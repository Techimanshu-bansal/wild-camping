import { useApp } from '../context/AppContext'

export default function Toast() {
  const { toast } = useApp()

  return (
    <div className={`toast${toast.visible ? ' show' : ''}`}>
      <i className="fa-solid fa-bell"></i> {toast.message}
    </div>
  )
}
