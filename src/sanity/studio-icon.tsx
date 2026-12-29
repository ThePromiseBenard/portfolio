import face from "../components/portfolio/art/face.png";

export function StudioIcon() {
  return (
    <span
      aria-hidden="true"
      data-studio-icon
      style={{ backgroundImage: `url("${face.src}")` }}
    />
  );
}
