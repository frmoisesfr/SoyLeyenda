// El modelo usa exactamente el recorrido del directo. El SVG sigue visible si falla WebGL.
const Maqueta = (() => {
  let renderer
  let stop = () => {}
  function close() {
    stop()
    stop = () => {}
  }

  function build(T, path, start) {
    const scene = new T.Scene()
    const length = path.getTotalLength()
    const points = Array.from({length: 400}, (_, i) => {
      const p = path.getPointAtLength(length * i / 400)
      return new T.Vector3(p.x - 106, 0, p.y - 60)
    })
    const line = new T.CatmullRomCurve3(points, true)
    const grid = new T.GridHelper(500, 50, 0x385065, 0x284153)
    grid.position.y = -4
    grid.material.transparent = true
    grid.material.opacity = .46
    scene.add(grid)
    const sun = new T.DirectionalLight(0xffebcc, 2.8)
    sun.position.set(-50, 120, 35)
    scene.add(sun, new T.HemisphereLight(0xccedff, 0x24304c, 1.65))
    const add = (geometry, color, lit = true) => {
      const Material = lit ? T.MeshStandardMaterial : T.MeshBasicMaterial
      const mesh = new T.Mesh(geometry, new Material({color}))
      scene.add(mesh)
      return mesh
    }
    const road = (size, height, color) => {
      const geometry = new T.TubeGeometry(line, 440, size, 10, true)
      geometry.scale(1, .34, 1)
      add(geometry, color).position.y = height
    }
    road(4.4, -2.35, 0x07121e)
    road(3.55, -.96, 0xafd9e7)
    road(2.85, -.45, 0x314561)
    road(.52, .56, 0xf6fbff)
    const origin = path.getPointAtLength(0)
    const offset = Math.hypot(origin.x-start[0],origin.y-start[1])/length
    const finish = line.getPointAt(offset)
    const kerbs = new T.InstancedMesh(new T.BoxGeometry(1.7,.58,1.15),new T.MeshStandardMaterial(),400)
    const transform = new T.Matrix4()
    let count = 0
    points.forEach((p,i) => {
      const a = points[(i+398)%400], b = points[(i+2)%400]
      const entry = p.clone().sub(a).normalize(), exit = b.clone().sub(p).normalize()
      const turn = entry.cross(exit).y
      if (Math.abs(turn)<.17) return
      const dir = b.clone().sub(a).normalize()
      const side = Math.sign(turn)*3
      transform.makeRotationY(-Math.atan2(dir.z,dir.x))
      transform.setPosition(p.x+side*dir.z,.13,p.z-side*dir.x)
      kerbs.setMatrixAt(count,transform)
      kerbs.setColorAt(count,new T.Color(i%4<2?0xff4924:0xffffff))
      count++
    })
    kerbs.count=count
    scene.add(kerbs)
    const gantry = add(new T.BoxGeometry(1.7,1.3,11), 0xff7532)
    gantry.position.set(finish.x,6,finish.z)
    const tangent = line.getTangentAt(offset)
    gantry.rotation.y = -Math.atan2(tangent.z,tangent.x)
    for (const side of [-1,1]) {
      const post = add(new T.BoxGeometry(1.25,8,1.25),0xcbe5f6)
      post.position.set(finish.x-side*tangent.z*5,2,finish.z+side*tangent.x*5)
    }
    const rider = add(new T.SphereGeometry(2.7,18,12),0xff8129,false)
    const trail = new T.InstancedMesh(new T.SphereGeometry(1.4,8,6),new T.MeshBasicMaterial(),36)
    const matrix = new T.Matrix4()
    const point = new T.Vector3()
    for (let i=0;i<trail.count;i++) {
      trail.setColorAt(i,new T.Color(0xff7025).lerp(new T.Color(0xffdd97),1-i/trail.count))
    }
    scene.add(trail)
    function lap(distance) {
      const u = (offset+distance)%1
      line.getPointAt(u,rider.position)
      rider.position.y = 2.8
      for (let i=0;i<trail.count;i++) {
        line.getPointAt((u+1-i*.002)%1,point)
        const size = 1-i/trail.count
        matrix.makeScale(size,size,size).setPosition(point.x,1.55,point.z)
        trail.setMatrixAt(i,matrix)
      }
      trail.instanceMatrix.needsUpdate = true
    }
    return {scene,lap}
  }

  function mount(host, track) {
    close()
    if (!host || Aventura.still() || typeof ThreeTrack==='undefined') return
    const T = ThreeTrack
    const canvas = renderer?.domElement || document.createElement('canvas')
    try {
      if (!renderer) {
        const context = canvas.getContext('webgl2',{alpha:true,antialias:true})
        if (!context) return
        renderer = new T.WebGLRenderer({canvas,context,alpha:true,antialias:true})
      }
      if (renderer.getContext().isContextLost()) return
      const {scene,lap} = build(T, host.querySelector('.map path'),Timing.line[track])
      const camera = new T.OrthographicCamera(-1,1,1,-1,.1,800)
      const events = new AbortController()
      const options = {signal:events.signal}
      let frame, last = 0, distance = 0, yaw = -.12, target = yaw, drag
      const resize = new ResizeObserver(() => {
        const width = host.clientWidth, height = host.clientHeight
        if (!width || !height) return
        const ratio = width/height
        const half = Math.max(69,111/ratio)
        Object.assign(camera,{left:-half*ratio,right:half*ratio,top:half,bottom:-half})
        camera.updateProjectionMatrix()
        renderer.setPixelRatio(Math.min(devicePixelRatio,Aventura.pref.quality===1?1:2))
        renderer.setSize(width,height,false)
      })
      const label = host.querySelector('.jd-sector')
      const zones = [0,1,2].map(i=>Asfalto.zone(track,i))
      let current = -1
      const tick = time => {
        if (!dialog.open || !host.isConnected || renderer.getContext().isContextLost()) return close()
        frame = requestAnimationFrame(tick)
        if (time-last<32 || document.hidden) return
        distance += Math.min(60,time-last)/12500
        last = time
        yaw += (target-yaw)*.16
        const angle = yaw + .045*Math.sin(time/2400)
        camera.zoom = 1/(1+Math.max(0,Math.abs(angle)-.16)*.55)
        camera.updateProjectionMatrix()
        camera.position.set(145*Math.sin(angle),185,145*Math.cos(angle))
        camera.lookAt(0,-6,0)
        const sector = Math.floor((distance%1)*3)
        if (sector!==current) {
          current = sector
          const zone = zones[current]
          label.textContent = 'S'+(current+1)+' · '+zone.name+' · '+Asfalto.focus[zone.kind]
        }
        lap(distance)
        renderer.render(scene,camera)
        host.classList.add('model-ready')
      }
      stop = () => {
        cancelAnimationFrame(frame)
        events.abort()
        resize.disconnect()
        canvas.remove()
        host.classList.remove('model-ready')
        scene.traverse(obj => {
          obj.geometry?.dispose()
          obj.material?.dispose()
          if (obj.isInstancedMesh) obj.dispose()
        })
        renderer.renderLists.dispose()
      }
      canvas.addEventListener('pointerdown', e => {
        drag = {x:e.clientX,angle:target}
        canvas.setPointerCapture(e.pointerId)
      },options)
      canvas.addEventListener('pointermove', e => {
        if (drag) target = Math.max(-.62,Math.min(.62,drag.angle+(e.clientX-drag.x)*.008))
        else if (e.pointerType==='mouse') target = (e.offsetX/host.clientWidth-.5)*.6
      },options)
      canvas.addEventListener('lostpointercapture',()=>{drag=null},options)
      canvas.addEventListener('pointerleave',()=>{if(!drag)target=-.12},options)
      host.append(canvas)
      resize.observe(host)
      frame = requestAnimationFrame(tick)
    } catch { close() }
  }
  return {mount,close}
})()
