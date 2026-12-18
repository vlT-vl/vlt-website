import '../css/landingscene.css'

const files = import.meta.glob('../res/landing/*.webp', { eager: true, import: 'default' })
const src = name => files[`../res/landing/${name}.webp`]

const W = 1600
const H = 840

const SCENE = [
  { id: 'desk', kind: 'desk', box: [342, 612, 906, 134] },
  { id: 'monitor-left', kind: 'monitor-left', box: [439, 239, 301, 437] },
  { id: 'monitor-right', kind: 'monitor-right', box: [740, 331, 421, 321] },
  { id: 'person', kind: 'person', box: [668, 335, 277, 365] },
  { id: 'laptop', kind: 'laptop', box: [668, 566, 263, 166] },
  { id: 'objects', kind: 'objects', box: [931, 585, 188, 151] },
]

const LOGOS = [
  { id: 'react', box: [472, 76, 86, 118] },
  { id: 'vmware', box: [654, 129, 299, 48] },
  { id: 'electron', box: [284, 152, 104, 104] },
  { id: 'javascript', box: [1026, 147, 82, 107] },
  { id: 'docker', box: [1190, 197, 137, 114] },
  { id: 'redhat', box: [199, 348, 211, 50] },
  { id: 'podman', box: [1191, 348, 242, 55], parts: [['podman-icon', [1191, 348, 56, 55]], ['podman-text', [1260, 355, 173, 41]]] },
  { id: 'node', box: [1244, 442, 165, 101] },
  { id: 'powershell', box: [285, 468, 81, 81] },
  { id: 'ring', box: [329, 588, 77, 77] },
  { id: 'vscode', box: [1242, 594, 90, 89] },
]

const place = ([x, y, w, h]) => ({
  left: `${(x / W) * 100}%`,
  top: `${(y / H) * 100}%`,
  width: `${(w / W) * 100}%`,
  height: `${(h / H) * 100}%`,
})

const Part = ({ name, box, className, index }) => (
  <img className={className} src={src(name)} alt="" draggable="false" decoding="async" style={{ ...place(box), '--i': index }} />
)

const LandingScene = () => (
  <div className="landing-scene" aria-hidden="true">
    {SCENE.map((piece, i) => (
      <Part key={piece.id} name={piece.id} box={piece.box} className={`scene-part scene-${piece.kind}`} index={i} />
    ))}
    {LOGOS.map((logo, i) =>
      logo.parts ? (
        <div key={logo.id} className="scene-part scene-logo" style={{ ...place(logo.box), '--i': SCENE.length + i }}>
          {logo.parts.map(([name, box]) => {
            const [x, y, w, h] = box
            const [bx, by, bw, bh] = logo.box
            return (
              <img
                key={name}
                src={src(name)}
                alt=""
                draggable="false"
                decoding="async"
                style={{ position: 'absolute', left: `${((x - bx) / bw) * 100}%`, top: `${((y - by) / bh) * 100}%`, width: `${(w / bw) * 100}%`, height: `${(h / bh) * 100}%` }}
              />
            )
          })}
        </div>
      ) : (
        <Part key={logo.id} name={logo.id} box={logo.box} className="scene-part scene-logo" index={SCENE.length + i} />
      ),
    )}
  </div>
)

export default LandingScene
