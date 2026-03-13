// App.jsx — Orchestrateur principal
import { useState, useCallback, useRef, useEffect } from 'react'
import { Scene }          from './components/Scene.jsx'
import { HUD }            from './components/HUD.jsx'
import { Modal }          from './components/Modal.jsx'
import { AvatarDialog }   from './components/AvatarDialog.jsx'
import { PauseMenu }      from './components/PauseMenu.jsx'
import { MobileJoystick } from './components/MobileJoystick.jsx'

function useIsTouchDevice() {
  const [isTouch, setIsTouch] = useState(false)
  useEffect(() => {
    setIsTouch('ontouchstart' in window || navigator.maxTouchPoints > 0)
  }, [])
  return isTouch
}

export default function App() {
  const [phase, setPhase]             = useState('entry')
  const [locked, setLocked]           = useState(false)
  const [nearArtwork, setNearArtwork] = useState(null)
  const [openArtwork, setOpenArtwork] = useState(null)
  const [nearAvatar,  setNearAvatar]  = useState(false)

  const cameraActionRef = useRef(null)
  const isTouch = useIsTouchDevice()

  const isExploring  = phase === 'exploring'
  const isModal      = phase === 'modal' && !!openArtwork
  const isAvatarOpen = phase === 'avatarDialog'
  const isAnyOverlay = isModal || isAvatarOpen
  const sceneVisible = phase !== 'entry'

  // ── Entrée ─────────────────────────────────────────────────────
  const handleEnter = useCallback(() => setPhase('exploring'), [])

  // ── Lock ───────────────────────────────────────────────────────
  const handleLockChange = useCallback((v) => setLocked(v), [])

  // ── Proximité ──────────────────────────────────────────────────
  const handleNearArtwork = useCallback((art) => setNearArtwork(art), [])
  const handleNearAvatar  = useCallback((v)   => setNearAvatar(v),   [])

  // ── Tableau ────────────────────────────────────────────────────
  const handleOpenArtwork = useCallback((art) => {
    setOpenArtwork(art)
    setPhase('modal')
    document.exitPointerLock?.()
  }, [])
  const handleCloseModal = useCallback(() => {
    setOpenArtwork(null)
    setPhase('exploring')
  }, [])

  // ── Avatar ─────────────────────────────────────────────────────
  const handleOpenAvatar  = useCallback(() => {
    setPhase('avatarDialog')
    document.exitPointerLock?.()
  }, [])
  const handleCloseAvatar = useCallback(() => setPhase('exploring'), [])

  // ── Clic droit = ferme l'overlay ouvert ────────────────────────
  useEffect(() => {
    if (!isAnyOverlay) return
    const h = (e) => {
      e.preventDefault()
      if (isModal)      handleCloseModal()
      if (isAvatarOpen) handleCloseAvatar()
    }
    window.addEventListener('contextmenu', h)
    return () => window.removeEventListener('contextmenu', h)
  }, [isAnyOverlay, isModal, isAvatarOpen, handleCloseModal, handleCloseAvatar])

  // Menu pause visible quand souris libre en exploration (pas de modale)
  const showPause = isExploring && !locked && !isAnyOverlay

  return (
    <>
      {/* ══ ÉCRAN D'ACCUEIL ════════════════════════════════════ */}
      {phase === 'entry' && (
        <div className="entry-overlay">
          <div className="entry-overlay__eyebrow">Portfolio Interactif · Data Science & IA</div>

          {/* ── Identité ── */}
          <div className="entry-overlay__name">Amine</div>
          <div className="entry-overlay__lastname">Himiche</div>

          <h1 className="entry-overlay__title">Musée<br />Virtuel</h1>
          <p className="entry-overlay__subtitle">
            Data Scientist · IA Générative · Développement
          </p>
          <div className="entry-overlay__divider" />

          {/* ── Bouton principal ── */}
          <button className="entry-btn" onClick={handleEnter}>
            Entrer dans le musée
          </button>

          {/* ── Liens sociaux ── */}
          <div className="entry-social">
            <a
              href="https://linkedin.com/in/votre-profil"  // ✏️ Votre URL LinkedIn
              target="_blank"
              rel="noopener noreferrer"
              className="entry-social__link entry-social__link--linkedin"
            >
              <LinkedInIcon />
              LinkedIn
            </a>
            <a
              href="https://github.com/votre-profil"       // ✏️ Votre URL GitHub
              target="_blank"
              rel="noopener noreferrer"
              className="entry-social__link entry-social__link--github"
            >
              <GitHubIcon />
              GitHub
            </a>
            <a
              href="https://linktr.ee/votre-profil"        // ✏️ Votre URL Linktree
              target="_blank"
              rel="noopener noreferrer"
              className="entry-social__link entry-social__link--linktree"
            >
              <LinktreeIcon />
              Linktree
            </a>
          </div>

          <p className="entry-overlay__hint">
            Cliquez dans la scène pour capturer la souris · ZQSD pour se déplacer
          </p>
        </div>
      )}

      {/* ══ SCÈNE 3D ══════════════════════════════════════════════ */}
      {sceneVisible && (
        <>
          <Scene
            locked={locked}
            onLockChange={handleLockChange}
            onNearArtwork={handleNearArtwork}
            nearArtwork={nearArtwork}
            onOpenArtwork={handleOpenArtwork}
            nearAvatar={nearAvatar}
            onNearAvatar={handleNearAvatar}
            onOpenAvatar={handleOpenAvatar}
            cameraActionRef={cameraActionRef}
          />

          <HUD nearArtwork={nearArtwork} nearAvatar={nearAvatar} locked={locked} />

          {/* Menu pause (Échap) */}
          <PauseMenu visible={showPause} />

          <MobileJoystick visible={isTouch} />
        </>
      )}

      {isModal      && <Modal artwork={openArtwork} onClose={handleCloseModal} />}
      {isAvatarOpen && <AvatarDialog onClose={handleCloseAvatar} />}
    </>
  )
}

// ── Icônes SVG inline (pas de dépendance externe) ───────────────────
function LinkedInIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" width="15" height="15" aria-hidden="true">
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
    </svg>
  )
}
function GitHubIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" width="15" height="15" aria-hidden="true">
      <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/>
    </svg>
  )
}
function LinktreeIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" width="15" height="15" aria-hidden="true">
      <path d="M7.953 15.066c-.08.163-.08.324-.08.486.08.648.566 1.052 1.214.972l2.914-.486v4.617c0 .81.567 1.457 1.377 1.457h.163c.81 0 1.377-.647 1.377-1.457v-4.617l2.914.486c.648.08 1.133-.324 1.214-.972 0-.162 0-.323-.08-.486L16.2 11.8l2.914-3.266c.405-.485.324-1.214-.162-1.619-.162-.08-.323-.162-.566-.162l-3.104.566.647-3.023c.162-.647-.243-1.295-.89-1.457-.162-.08-.324-.08-.486 0L12 3.677l-2.553-.838c-.162-.08-.324-.08-.486 0-.647.162-1.052.81-.89 1.457l.648 3.023-3.104-.566c-.647-.08-1.214.405-1.295 1.052-.08.243 0 .486.162.73L7.396 11.8l-1.443 3.266z"/>
    </svg>
  )
}
