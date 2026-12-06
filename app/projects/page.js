import { redirect } from "next/navigation";

// projects now live on the home page
export default function Projects() {
  redirect("/#projects");
}
