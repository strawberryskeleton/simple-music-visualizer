
const file = document.getElementById("file")
const audio = document.getElementById("audio")
const canvas = document.getElementById("canvas")
const ctx = canvas.getContext("2d")

let cssWidth = 0
let cssHeight = 0

function resizeCanvas() {
    const dpr = window.devicePixelRation || 1
    const rect = canvas.getBoundingClientRect()
    
    cssWidth = rect.width
    cssHeight = rect.height

    canvas.width = Math.max(1, Math.round(cssWidth * dpr))
    canvas.height = Math.max(1, Math.round(cssHeight * dpr))

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
}

resizeCanvas()

const resizeObserver = new ResizeObserver(resizeCanvas)
resizeObserver.observe(canvas)



file.onchange = () => {
    if (!file.files.length) return

    audio.src = URL.createObjectURL(file.files[0])
}


let audioCtx
let analyzer
let data

audio.onplay = () => {
    if (!audioCtx) {
        audioCtx = new AudioContext()

        const source = audioCtx.createMediaElementSource(audio)
        analyzer = audioCtx.createAnalyser()

        source.connect(analyzer)
        analyzer.connect(audioCtx.destination)

        analyzer.fftSize = 64
        analyzer.smoothingTimeConstant = 0.85

        data = new Uint8Array(analyzer.frequencyBinCount)

        console.log(data)
        draw()
    }

    audioCtx.resume()
}


// ctx.fillRect(0, 0, 50, 100)

function draw () {
    analyzer.getByteFrequencyData(data)

    ctx.clearRect(0, 0, canvas.width, canvas.height)

    // const barWidth = canvas.width / data.length
    const barWidth = canvas.width / (data.length * 2)

    ctx.fillStyle = "#cae2f7e0"

    // for (let i = data.length - 1; i >= 0; i--) {
    //     const height = (data[i] / 255) * canvas.height

    //     ctx.fillRect(
    //         i * barWidth,
    //         canvas.height - height,
    //         barWidth - 2,
    //         height
    //     )
    // }

    for (let i = 0; i < data.length; i++) {
        // const height = data[i]
        const height = (data[i] / 255) * cssHeight


        ctx.fillRect(
            (cssWidth / 2) + i * barWidth,
            cssHeight - height,
            Math.max(barWidth - 2, 1),
            height
        )

        ctx.fillRect(
            (cssWidth / 2) - (i+1) * barWidth,
            cssHeight - height,
            Math.max(barWidth - 2, 1),
            height
        )
    }

    requestAnimationFrame(draw)
}
