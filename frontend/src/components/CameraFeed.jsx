import { useRef, useEffect, forwardRef, useImperativeHandle } from 'react'

const CameraFeed = forwardRef(function CameraFeed(props, ref) {
  const videoRef = useRef(null)
  const canvasRef = useRef(null)

  useEffect(() => {
    navigator.mediaDevices.getUserMedia({ video: { width: 1280, height: 720 } })
      .then(stream => { if (videoRef.current) videoRef.current.srcObject = stream })
      .catch(console.error)
    return () => videoRef.current?.srcObject?.getTracks().forEach(t => t.stop())
  }, [])

  useImperativeHandle(ref, () => ({
    capture() {
      const video = videoRef.current
      const canvas = canvasRef.current
      canvas.width = video.videoWidth
      canvas.height = video.videoHeight
      canvas.getContext('2d').drawImage(video, 0, 0)
      return canvas.toDataURL('image/jpeg', 0.85).split(',')[1]
    }
  }))

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      <video
        ref={videoRef}
        autoPlay
        playsInline
        style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
      />
      <canvas ref={canvasRef} style={{ display: 'none' }} />
    </div>
  )
})

export default CameraFeed