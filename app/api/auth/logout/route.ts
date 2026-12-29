import { deleteUserSession } from "@/lib/user-session";

export async function POST() {
  await deleteUserSession();
  return new Response(null, { status: 204 });
}
