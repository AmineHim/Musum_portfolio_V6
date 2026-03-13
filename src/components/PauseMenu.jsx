// PauseMenu.jsx — Menu affiché quand Échap est pressé (souris libérée)
// S'affiche uniquement pendant la phase "exploring" et quand locked = false.
// Disparaît dès que le joueur clique dans la scène pour reprendre.

export function PauseMenu({ visible }) {
  if (!visible) return null

  return (
    <div className="pause-overlay" aria-label="Menu pause">
      <div className="pause-menu">

        {/* Titre */}
        <div className="pause-menu__eyebrow">Pause</div>
        <h2 className="pause-menu__title">Musée Virtuel</h2>
        <div className="pause-menu__divider" />

        {/* Instruction de reprise */}
        <p className="pause-menu__resume">
          Cliquez dans la scène<br />pour reprendre l'exploration
        </p>

        {/* Rappel des contrôles */}
        <ul className="pause-menu__controls">
          {[
            ['Z Q S D', 'Se déplacer'],
            ['Souris',  'Regarder'],
            ['E',       'Interagir'],
            ['Échap',   'Libérer la souris'],
          ].map(([key, label]) => (
            <li key={key} className="pause-menu__control-row">
              <span className="pause-menu__key">{key}</span>
              <span className="pause-menu__key-label">{label}</span>
            </li>
          ))}
        </ul>

      </div>
    </div>
  )
}
