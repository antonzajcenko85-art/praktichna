// Сторінка входу й реєстрації (практична робота 5). Не змінюйте цей файл.
import { ActionForm } from "@/components/action-form";
import { db } from "@/lib/data/db/client";
import { signInAction, signOutAction, signUpAction } from "./actions";

const field = "w-full rounded border px-2 py-1";
const button = "rounded bg-black px-3 py-1 text-white";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next = "/" } = await searchParams;
  const configured = !!(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
  const { data } = configured ? await db().auth.getUser() : { data: { user: null } };
  return (
    <main className="mx-auto w-full max-w-md space-y-8 p-6">
      {data.user ? (
        <section className="space-y-2 rounded border p-3">
          <p>
            Ви увійшли як <strong>{data.user.email}</strong>.
          </p>
          <form action={signOutAction}>
            <button className="rounded border px-3 py-1">Вийти</button>
          </form>
        </section>
      ) : null}
      {!configured && <p role="alert">Supabase не налаштовано. Вхід тимчасово недоступний.</p>}
      <section>
        <h1 className="mb-3 text-xl font-semibold">Вхід</h1>
        <ActionForm action={signInAction} className="space-y-2">
          <input type="hidden" name="next" value={next} />
          <input name="email" type="email" required placeholder="Пошта" className={field} />
          <input name="password" type="password" required placeholder="Пароль" className={field} />
          <button className={button}>Увійти</button>
        </ActionForm>
      </section>
      <section>
        <h2 className="mb-3 text-xl font-semibold">Реєстрація</h2>
        <ActionForm action={signUpAction} className="space-y-2">
          <input type="hidden" name="next" value={next} />
          <input name="full_name" required placeholder="Ім'я та прізвище" className={field} />
          <input name="email" type="email" required placeholder="Пошта" className={field} />
          <input name="password" type="password" required minLength={6} placeholder="Пароль (від 6 символів)" className={field} />
          <button className={button}>Зареєструватися</button>
        </ActionForm>
      </section>
    </main>
  );
}

export const dynamic = "force-dynamic";
