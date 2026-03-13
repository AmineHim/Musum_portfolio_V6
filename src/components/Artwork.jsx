// Artwork.jsx — Tableau 3D avec image texture ou art abstrait procédural
//
// ── Comment ajouter vos images ───────────────────────────────────────
//  1. Déposez vos images dans  /public/images/
//     Ex : /public/images/experience.jpg
//  2. Dans artworks.js, renseignez :
//     texturePath: '/images/experience.jpg'
//  3. Le tableau charge l'image et l'affiche sur la toile.
//     Si texturePath est null, une texture abstraite est générée à la place.
// ────────────────────────────────────────────────────────────────────

import { useMemo, useRef, Suspense } from 'react'
import { useFrame } from '@react-three/fiber'
import { useTexture } from '@react-three/drei'
import * as THREE from 'three'

// ────────────────────────────────────────────────────────────────────
//  Texture abstraite procédurale (fallback quand pas d'image)
// ────────────────────────────────────────────────────────────────────
function useProceduralTexture(baseColor, accentColor, artworkId) {
  return useMemo(() => {
    const W = 512, H = 368
    const canvas = document.createElement('canvas')
    canvas.width = W; canvas.height = H
    const ctx = canvas.getContext('2d')

    ctx.fillStyle = '#F2EDE4'
    ctx.fillRect(0, 0, W, H)

    if (artworkId === 'experience') {
      const grad = ctx.createLinearGradient(0, 0, W, H)
      grad.addColorStop(0, baseColor + '18'); grad.addColorStop(1, accentColor + '10')
      ctx.fillStyle = grad; ctx.fillRect(0, 0, W, H)
      ctx.fillStyle = baseColor + '22'
      for (let x = 30; x < W; x += 28)
        for (let y = 30; y < H; y += 28) {
          ctx.beginPath(); ctx.arc(x, y, 1.5, 0, Math.PI * 2); ctx.fill()
        }
      ctx.fillStyle = baseColor + 'CC'
      ctx.fillRect(60,80,140,4); ctx.fillRect(60,140,90,4); ctx.fillRect(60,200,180,4)
      ctx.fillStyle = accentColor + '88'
      ctx.fillRect(280,60,4,200); ctx.fillRect(330,100,4,140)
      ctx.beginPath(); ctx.arc(360,240,70,0,Math.PI*2)
      ctx.strokeStyle = baseColor+'AA'; ctx.lineWidth=2; ctx.stroke()
      ctx.beginPath(); ctx.arc(360,240,45,0,Math.PI*2)
      ctx.fillStyle = accentColor+'33'; ctx.fill()

    } else if (artworkId === 'education') {
      const grad = ctx.createRadialGradient(W/2,H/2,0,W/2,H/2,W*0.6)
      grad.addColorStop(0,'#FFF8F0'); grad.addColorStop(1,'#EDD8BE22')
      ctx.fillStyle = grad; ctx.fillRect(0,0,W,H)
      for (let r = 30; r < 220; r += 30) {
        ctx.beginPath(); ctx.arc(W/2,H/2+40,r,Math.PI,Math.PI*2)
        ctx.strokeStyle = baseColor+Math.floor((1-r/220)*200).toString(16).padStart(2,'0')
        ctx.lineWidth=1.5; ctx.stroke()
      }
      ctx.strokeStyle = accentColor+'AA'; ctx.lineWidth=2
      ctx.beginPath(); ctx.moveTo(40,H-40); ctx.lineTo(W-40,40); ctx.stroke()
      [[50,180,30,80],[100,200,22,60],[140,190,28,70]].forEach(([x,y,w,h]) => {
        ctx.fillStyle=baseColor+'66'; ctx.fillRect(x,y,w,h)
        ctx.strokeStyle=baseColor+'CC'; ctx.lineWidth=1; ctx.strokeRect(x,y,w,h)
      })

    } else if (artworkId === 'projects') {
      ctx.fillStyle='#F0F5F1'; ctx.fillRect(0,0,W,H)
      ctx.strokeStyle=accentColor+'22'; ctx.lineWidth=1
      for (let x=0;x<W;x+=32){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,H);ctx.stroke()}
      for (let y=0;y<H;y+=32){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke()}
      ctx.strokeStyle=baseColor; ctx.lineWidth=2; ctx.beginPath()
      ctx.moveTo(80,60);ctx.lineTo(200,60);ctx.lineTo(200,120)
      ctx.lineTo(320,120);ctx.lineTo(320,60);ctx.lineTo(420,60);ctx.lineTo(420,200)
      ctx.lineTo(280,200);ctx.lineTo(280,280);ctx.lineTo(120,280)
      ctx.lineTo(120,180);ctx.lineTo(80,180);ctx.lineTo(80,60);ctx.stroke()
      [[200,60],[200,120],[320,120],[320,60],[420,200],[280,200],[280,280],[120,280],[120,180]]
        .forEach(([nx,ny]) => {
          ctx.beginPath();ctx.arc(nx,ny,5,0,Math.PI*2)
          ctx.fillStyle=accentColor;ctx.fill()
          ctx.strokeStyle=baseColor;ctx.lineWidth=1.5;ctx.stroke()
        })

    } else { // contact
      const grad = ctx.createLinearGradient(0,0,W,H)
      grad.addColorStop(0,'#F5F2FB'); grad.addColorStop(1,'#EDE8F5')
      ctx.fillStyle=grad; ctx.fillRect(0,0,W,H)
      for (let i=1;i<=5;i++){
        ctx.beginPath();ctx.arc(W/2,H/2,i*40,0,Math.PI*2)
        ctx.strokeStyle=baseColor+Math.floor(180/i).toString(16).padStart(2,'0')
        ctx.lineWidth=1;ctx.stroke()
      }
      ctx.strokeStyle=accentColor+'55';ctx.lineWidth=1.5
      for(let i=0;i<6;i++){ctx.beginPath();ctx.moveTo(i*80,0);ctx.lineTo(i*80+H,H);ctx.stroke()}
      ctx.beginPath();ctx.arc(W/2,H/2,12,0,Math.PI*2);ctx.fillStyle=baseColor;ctx.fill()
      ctx.beginPath();ctx.arc(W/2,H/2,6,0,Math.PI*2);ctx.fillStyle=accentColor;ctx.fill()
    }

    // Grain
    for (let i=0;i<3000;i++){
      ctx.fillStyle=`rgba(0,0,0,${Math.random()*0.025})`
      ctx.fillRect(Math.random()*W,Math.random()*H,1,1)
    }
    return new THREE.CanvasTexture(canvas)
  }, [baseColor, accentColor, artworkId])
}

// ────────────────────────────────────────────────────────────────────
//  Toile avec image réelle (useTexture de @react-three/drei)
//  Enveloppée dans <Suspense> car le chargement est asynchrone
// ────────────────────────────────────────────────────────────────────
function ImageCanvas({ texturePath, size }) {
  const [fw, fh] = size
  const texture = useTexture(texturePath)

  // Recadrage cover : l'image remplit le cadre sans déformation
  useMemo(() => {
    texture.wrapS = THREE.ClampToEdgeWrapping
    texture.wrapT = THREE.ClampToEdgeWrapping
    // Ratio image vs ratio cadre
    const imgRatio   = texture.image?.width  / texture.image?.height || 1
    const frameRatio = fw / fh
    if (imgRatio > frameRatio) {
      // Image plus large → crop horizontal
      const scale = frameRatio / imgRatio
      texture.repeat.set(scale, 1)
      texture.offset.set((1 - scale) / 2, 0)
    } else {
      // Image plus haute → crop vertical
      const scale = imgRatio / frameRatio
      texture.repeat.set(1, scale)
      texture.offset.set(0, (1 - scale) / 2)
    }
    texture.needsUpdate = true
  }, [texture, fw, fh])

  return (
    <mesh position={[0, 0, 0.01]}>
      <planeGeometry args={[fw, fh]} />
      <meshStandardMaterial map={texture} roughness={0.75} />
    </mesh>
  )
}

// ────────────────────────────────────────────────────────────────────
//  Toile avec texture procédurale (fallback)
// ────────────────────────────────────────────────────────────────────
function ProceduralCanvas({ artColor, artAccent, id, size }) {
  const [fw, fh] = size
  const artTex = useProceduralTexture(artColor, artAccent, id)
  return (
    <mesh position={[0, 0, 0.01]}>
      <planeGeometry args={[fw, fh]} />
      <meshStandardMaterial map={artTex} roughness={0.8} />
    </mesh>
  )
}

// ────────────────────────────────────────────────────────────────────
//  Composant principal Artwork
// ────────────────────────────────────────────────────────────────────
export function Artwork({ artwork, isNear, onClick }) {
  const { position, rotation, size, artColor, artAccent, id, texturePath } = artwork
  const [fw, fh] = size
  const frameThickness = 0.12
  const frameDepth     = 0.08

  // Halo de proximité
  const glowRef = useRef()
  useFrame(() => {
    if (!glowRef.current) return
    const target = isNear ? 0.35 : 0
    glowRef.current.intensity += (target - glowRef.current.intensity) * 0.08
  })

  // ⚠️ GUARD ANTI-BOUCLE : n'interagit que si la souris est déjà capturée.
  // Sans ce test, le clic "reprendre le contrôle" sur le canvas déclencherait
  // simultanément l'ouverture de la modale en arrière-plan.
  const handleClick = (e) => {
    if (!document.pointerLockElement) return
    e.stopPropagation()
    onClick(artwork)
  }

  return (
    <group position={position} rotation={rotation}>

      {/* ── Cadre ── */}
      {[
        [0,  fh/2 + frameThickness/2, frameDepth/2, fw + frameThickness*2, frameThickness, frameDepth],
        [0, -fh/2 - frameThickness/2, frameDepth/2, fw + frameThickness*2, frameThickness, frameDepth],
        [-fw/2 - frameThickness/2, 0, frameDepth/2, frameThickness, fh, frameDepth],
        [ fw/2 + frameThickness/2, 0, frameDepth/2, frameThickness, fh, frameDepth],
      ].map(([x,y,z,sx,sy,sz], i) => (
        <mesh key={i} position={[x,y,z]} castShadow>
          <boxGeometry args={[sx,sy,sz]} />
          <meshStandardMaterial color="#1A1918" roughness={0.3} metalness={0.1} />
        </mesh>
      ))}

      {/* ── Toile : image réelle ou texture procédurale ── */}
      {texturePath ? (
        <Suspense fallback={
          /* Placeholder gris clair pendant le chargement de l'image */
          <mesh position={[0, 0, 0.01]}>
            <planeGeometry args={[fw, fh]} />
            <meshStandardMaterial color="#E8E4DF" roughness={0.9} />
          </mesh>
        }>
          <ImageCanvas texturePath={texturePath} size={size} />
        </Suspense>
      ) : (
        <ProceduralCanvas artColor={artColor} artAccent={artAccent} id={id} size={size} />
      )}

      {/* ── Halo de proximité ── */}
      <pointLight
        ref={glowRef}
        position={[0, 0, 0.5]}
        intensity={0}
        color="#FFF5D0"
        distance={3}
      />

      {/* ── Hitbox invisible (large zone de clic) ── */}
      <mesh
        position={[0, 0, 0.05]}
        onClick={handleClick}
        visible={false}
      >
        <planeGeometry args={[fw + frameThickness * 2 + 0.5, fh + frameThickness * 2 + 0.5]} />
        <meshBasicMaterial transparent opacity={0} />
      </mesh>

    </group>
  )
}
