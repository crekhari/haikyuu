// Shows which build is live, so after a push you can tell if Discord loaded it.
const sha = import.meta.env.VITE_BUILD_SHA

export default function BuildTag() {
  return <small className="build-tag">{sha ? sha.slice(0, 7) : 'local'}</small>
}
