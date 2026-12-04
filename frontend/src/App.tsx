import { FormEvent, useEffect, useState } from "react";

type User = {
  id: string;
  name: string;
  email: string;
  created_at: string;
};

async function getError(response: Response): Promise<string> {
  const body: { error?: string } = await response.json();
  return body.error ?? "The request could not be completed";
}

function App() {
  const [users, setUsers] = useState<User[]>([]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadUsers = async () => {
      try {
        const response = await fetch("/api/users");
        if (!response.ok) {
          throw new Error(await getError(response));
        }
        setUsers((await response.json()) as User[]);
      } catch (loadError) {
        setError(
          loadError instanceof Error ? loadError.message : "Could not load users",
        );
      } finally {
        setLoading(false);
      }
    };

    void loadUsers();
  }, []);

  const addUser = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const response = await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email }),
      });
      if (!response.ok) {
        throw new Error(await getError(response));
      }
      const user = (await response.json()) as User;
      setUsers((currentUsers) => [user, ...currentUsers]);
      setName("");
      setEmail("");
    } catch (submitError) {
      setError(
        submitError instanceof Error ? submitError.message : "Could not add user",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="page">
      <header className="page-header">
        <div className="brand-mark" aria-hidden="true">U</div>
        <div>
          <p className="eyebrow">Workspace</p>
          <h1>User directory</h1>
        </div>
      </header>

      <section className="intro">
        <div>
          <p className="eyebrow">People</p>
          <h2>Users</h2>
          <p className="intro-copy">A simple place to manage your team directory.</p>
        </div>
        <span className="count-badge">{users.length} total</span>
      </section>

      {error && <div className="alert" role="alert">{error}</div>}

      <section className="panel form-panel" aria-labelledby="add-user-heading">
        <div className="panel-heading">
          <div className="icon-tile" aria-hidden="true">+</div>
          <div>
            <h3 id="add-user-heading">Add a user</h3>
            <p>Enter the details below to create a record.</p>
          </div>
        </div>
        <form className="user-form" onSubmit={addUser}>
          <label>
            <span>Name</span>
            <input
              autoComplete="name"
              maxLength={100}
              onChange={(event) => setName(event.target.value)}
              placeholder="e.g. Alex Morgan"
              required
              value={name}
            />
          </label>
          <label>
            <span>Email address</span>
            <input
              autoComplete="email"
              maxLength={254}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="alex@company.com"
              required
              type="email"
              value={email}
            />
          </label>
          <button disabled={submitting} type="submit">
            {submitting ? "Adding..." : "Add user"}
          </button>
        </form>
      </section>

      <section className="panel table-panel" aria-labelledby="directory-heading">
        <div className="table-heading">
          <div>
            <h3 id="directory-heading">Directory</h3>
            <p>Users in your workspace</p>
          </div>
          <span className="count-badge">{users.length} {users.length === 1 ? "user" : "users"}</span>
        </div>
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th scope="col">Name</th>
                <th scope="col">Email address</th>
                <th scope="col">Added</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td className="empty-state" colSpan={3}>Loading users...</td></tr>
              ) : users.length === 0 ? (
                <tr><td className="empty-state" colSpan={3}>No users yet. Add the first user above.</td></tr>
              ) : (
                users.map((user) => (
                  <tr key={user.id}>
                    <td>
                      <div className="user-cell">
                        <span className="avatar">{user.name.trim().charAt(0).toUpperCase()}</span>
                        <span className="user-name">{user.name}</span>
                      </div>
                    </td>
                    <td className="email-cell">{user.email}</td>
                    <td className="date-cell">
                      {new Date(user.created_at).toLocaleDateString(undefined, {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                      })}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
      <footer>Users are stored securely in your PostgreSQL database.</footer>
    </main>
  );
}

export default App;
