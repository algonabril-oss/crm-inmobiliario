import { redirect } from "next/navigation";

/* La raíz redirige al dashboard (el middleware se encarga de auth) */
export default function Home() {
    redirect("/dashboard");
}
