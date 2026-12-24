
const Spinner = ({ color = "white" }: { color?: string }) => {
  return (
    <div
      className="loader-spinner"
      style={{
        borderColor: `rgba(${color === "white" ? "255, 255, 255" : color}, 0.3)`,
        borderTopColor: color
      }}
    ></div>
  )
}

export default Spinner;