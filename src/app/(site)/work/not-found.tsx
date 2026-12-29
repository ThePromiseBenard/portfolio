import Link from "next/link";
import shared from "@/components/portfolio/sections.module.css";

export default function ProjectNotFound() {
  return (
    <div className={shared.opening}>
      <p className={shared.label}>404</p>
      <h1>Project not found.</h1>
      <Link className={shared.link} href="/work">
        All work
      </Link>
    </div>
  );
}
