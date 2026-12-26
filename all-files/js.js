(() => {
  'use strict'

  // 首次有声操作再解码。本地分文件版无法 fetch 文件，直接用媒体元素。
  const audio = (() => {
    const files = {
      beep: './button.mp3',
      start: './power.mp3',
      wind: './operation.mp3'
    }
    const Engine = window.AudioContext || window.webkitAudioContext
    const localFiles = location.protocol === 'file:' && !files.wind.startsWith('data:')
    const playing = new Map()
    // 原版外机从接触器吸合到压缩机起转约 9.2 秒，末尾才与循环风声重叠。
    const WIND_DELAY = 7.5
    let pendingStartup = false
    let context, buffers, ready, revision = 0

    function prepare() {
      if (!Engine || localFiles) return
      try {
        context = new Engine()
        ready = Promise.all(Object.entries(files).map(async ([name, url]) => {
          const data = await (await fetch(url)).arrayBuffer()
          return [name, await context.decodeAudioData(data)]
        })).then(entries => {
          buffers = Object.fromEntries(entries)
        }).catch(() => {
          context.close().catch(() => {})
          context = null
        })
      } catch { context = null }
    }

    // 统一两种播放方式的淡入、调速和停止，旧声音结束时不影响下一次开机。
    function voice(name, volume, rate = 1, fade = 0, delay = 0) {
      const previous = playing.get(name)
      if (previous) previous.stop(0.012)
      const loop = name === 'wind'
      let set, stop
      const end = () => {
        if (playing.get(name)?.stop !== stop) return
        playing.delete(name)
        if (!playing.size && context) context.suspend().catch(() => {})
      }

      if (buffers) {
        const node = context.createBufferSource()
        const gain = context.createGain()
        const startAt = context.currentTime + delay
        node.buffer = buffers[name]
        node.loop = loop
        node.playbackRate.value = rate
        gain.gain.value = fade ? 0 : volume
        node.connect(gain).connect(context.destination)
        node.onended = () => {
          node.disconnect()
          gain.disconnect()
          end()
        }
        set = (level, speed, seconds) => {
          const now = Math.max(context.currentTime, startAt)
          gain.gain.setTargetAtTime(level, now, seconds / 4)
          node.playbackRate.setTargetAtTime(speed, now, seconds / 3)
        }
        stop = seconds => {
          if (context.currentTime < startAt) {
            node.stop()
            return
          }
          set(0, loop ? 0.65 : rate, seconds)
          node.stop(context.currentTime + seconds)
        }
        if (fade) set(volume, rate, fade)
        node.start(startAt)
      } else {
        const node = new Audio(files[name])
        node.loop = loop
        node.preservesPitch = false
        node.playbackRate = rate
        node.volume = fade ? 0 : volume
        node.onended = node.onerror = end
        let timer, pending
        set = (level, speed, seconds) => {
          if (pending) {
            volume = level
            node.playbackRate = speed
            return
          }
          clearInterval(timer)
          const from = node.volume, start = performance.now()
          node.playbackRate = speed
          timer = setInterval(() => {
            const t = Math.min(1, (performance.now() - start) / (seconds * 1000))
            node.volume = from + (level - from) * t
            if (t === 1) {
              clearInterval(timer)
              if (!level) { node.pause(); end() }
            }
          }, 24)
        }
        stop = seconds => {
          if (pending) {
            clearTimeout(pending)
            end()
            return
          }
          if (seconds > 0.03) return set(0, rate, seconds)
          clearInterval(timer)
          node.pause()
          end()
        }
        const start = () => {
          pending = null
          if (fade) set(volume, node.playbackRate, fade)
          node.play().catch(end)
        }
        if (delay) pending = setTimeout(start, delay * 1000)
        else start()
      }
      playing.set(name, { set, stop })
    }

    function apply({ power, muted, fan }, event) {
      if (muted || !power) {
        for (const track of playing.values()) track.stop(muted ? 0.015 : 0.48)
        if (!muted && event === 'power') voice('beep', 0.64, 0.87)
        return
      }
      if (event !== 'mute') voice('beep', event === 'power' ? 0.66 : 0.52)
      const gain = [0, 0.23, 0.4, 0.65][fan]
      const rate = [0, 0.83, 1, 1.13][fan]
      const wind = playing.get('wind')
      if (wind && event === 'setting') {
        wind.set(gain, rate, 0.7)
      } else if (event === 'power') {
        voice('start', 0.45)
        voice('wind', gain, rate, 1.65, WIND_DELAY)
      } else {
        voice('wind', gain, rate, 0.35)
      }
    }

    function update(state, event) {
      if (event === 'init') return
      const token = ++revision
      if (!state.power || state.muted) pendingStartup = false
      else if (event === 'power') pendingStartup = true
      // 待机时取消静音无需启动音频设备，也不要唤醒已挂起的上下文。
      if (event === 'mute' && !state.power && !state.muted) return
      if (!state.muted && !ready && !context) prepare()
      if (!state.muted && context?.state === 'suspended') context.resume().catch(() => {})
      const run = () => {
        if (token !== revision) return
        // 解码期间调温或切换风速，仍须先播放开机录音。
        apply(state, pendingStartup ? 'power' : event)
        pendingStartup = false
        if (!playing.size && context) context.suspend().catch(() => {})
      }
      if (ready && !buffers) ready.then(run)
      else run()
    }

    return { update }
  })()

  const byId = id => document.getElementById(id)
  const MIN = 16, MAX = 31
  const STORAGE_KEY = 'portable-ac.settings'
  const LIFETIME = 30 * 86400 * 1000
  const winds = ['', '低风', '中风', '高风']

  function loadSettings() {
    const month = new Date().getMonth() + 1
    const winter = month >= 11 || month <= 2
    const defaults = { mode: winter ? 'hot' : 'cold', temperature: winter ? 28 : 22, fan: 2, muted: false }
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      // 兼容原版的三个独立字段，原版过期时间以秒存储。
      const saved = raw ? JSON.parse(raw) : {
        mode: localStorage.getItem('mode'),
        temperature: Number(localStorage.getItem('temperature')),
        expires: Number(localStorage.getItem('expirationTime')) * 1000
      }
      if (!Number.isFinite(saved?.expires) || saved.expires <= Date.now()) return defaults
      const { mode, temperature, fan, muted } = saved
      if (mode !== 'cold' && mode !== 'hot') return defaults
      if (!Number.isInteger(temperature) || temperature < MIN || temperature > MAX) return defaults
      return { mode, temperature, fan: [1, 2, 3].includes(fan) ? fan : 2, muted: muted === true }
    } catch {
      return defaults
    }
  }

  const state = { power: false, ...loadSettings() }
  function saveSettings() {
    const { mode, temperature, fan, muted } = state
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        mode, temperature, fan, muted, expires: Date.now() + LIFETIME
      }))
    } catch { /* 隐私模式或空间不足时，仍可在当前页面操作。 */ }
  }

  function render(event) {
    const { power, mode, temperature, fan, muted } = state
    const modeName = mode === 'cold' ? '制冷' : '制热'
    const windName = winds[fan]
    const soundName = muted ? '已静音' : '音效开'
    const body = document.body
    body.dataset.power = power ? 'on' : 'off'
    body.dataset.mode = mode
    body.dataset.fan = fan
    byId('tempNumber').textContent = byId('setting').textContent = temperature
    byId('modeText').textContent = modeName
    document.querySelector('.temperature').setAttribute('aria-hidden', !power)
    byId('open').setAttribute('aria-pressed', power)
    byId('open').title = power ? '关机' : '开机'
    for (const id of ['hot', 'cold']) {
      byId(id).disabled = !power
      byId(id).setAttribute('aria-pressed', power && mode === id)
    }
    byId('plus').disabled = !power || temperature === MAX
    byId('minus').disabled = !power || temperature === MIN
    byId('fanSpeed').disabled = !power
    byId('fanLabel').textContent = windName
    byId('fanSpeed').setAttribute('aria-label', '切换风速，当前' + windName)
    byId('fanSpeed').title = '切换至' + winds[fan % 3 + 1]
    byId('mute').setAttribute('aria-pressed', muted)
    byId('mute').title = muted ? '开启音效' : '静音'
    byId('soundLabel').textContent = soundName
    byId('announcement').textContent = [
      power ? modeName + temperature + '摄氏度，' + windName : '待机', soundName
    ].join('，')
    if (event === 'setting' || event === 'mute') saveSettings()
    audio.update(state, event)
  }

  byId('open').addEventListener('click', () => {
    state.power = !state.power
    render('power')
  })
  byId('mute').addEventListener('click', () => {
    state.muted = !state.muted
    render('mute')
  })
  for (const mode of ['cold', 'hot']) {
    byId(mode).addEventListener('click', () => {
      if (mode === state.mode) return
      state.mode = mode
      render('setting')
    })
  }
  byId('fanSpeed').addEventListener('click', () => {
    state.fan = state.fan % 3 + 1
    render('setting')
  })
  for (const id of ['minus', 'plus']) {
    byId(id).addEventListener('click', () => {
      state.temperature += id === 'plus' ? 1 : -1
      render('setting')
    })
  }

  document.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.isComposing) return
    const key = event.key.toLowerCase()
    if (event.repeat && (key === 'p' || key === 'm')) return
    const shortcuts = { arrowup: 'plus', arrowdown: 'minus', p: 'open', m: 'mute' }
    const button = byId(shortcuts[key])
    if (button && !button.disabled) {
      event.preventDefault()
      button.click()
    }
  })
  render('init')
})()
