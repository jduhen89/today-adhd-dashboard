import './PillTag.css'

export default function PillTag({ children, icon, ...rest }) {
  return (
    <div className="pill-tag" {...rest}>
      {children}
      {icon}
    </div>
  )
}
