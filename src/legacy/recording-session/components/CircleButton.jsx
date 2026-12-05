import './CircleButton.css'

export default function CircleButton({ children, ...rest }) {
  return (
    <div className="circle-btn" {...rest}>
      {children}
    </div>
  )
}
