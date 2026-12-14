import { sveltekit } from "@sveltejs/kit/vite";
import tailwind from "@tailwindcss/vite";
export default { plugins: [tailwind(), sveltekit()] };
