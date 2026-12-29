import { Link } from "@tanstack/react-router";
import { FiLink, FiMove, FiUploadCloud } from "react-icons/fi";
import { ButtonLink, Logo } from "~/components/ui";
import { MAX_FILE_SIZE_MB } from "~/lib/forms";
import styles from "./LandingPage.module.css";
import { LiveDemo } from "./LiveDemo";

/** One drawing per field type, to show what each one looks like in a form. */
const FIELD_TYPES = [
  { name: "Short answer", sample: <span className={styles.box}>Maya Okafor</span> },
  {
    name: "Paragraph",
    sample: (
      <span className={`${styles.box} ${styles.tall}`}>
        The talk ran long, but the demo was worth it.
      </span>
    ),
  },
  { name: "Number", sample: <span className={styles.box}>12</span> },
  { name: "Email", sample: <span className={styles.box}>maya@example.com</span> },
  {
    name: "Multiple choice",
    sample: (
      <span className={styles.choices}>
        <span data-shape="round" data-on /> Yes
        <span data-shape="round" /> No
      </span>
    ),
  },
  {
    name: "Checkboxes",
    sample: (
      <span className={styles.choices}>
        <span data-on /> Mon
        <span data-on /> Tue
        <span /> Wed
      </span>
    ),
  },
  { name: "Date", sample: <span className={styles.box}>2027-03-18</span> },
  { name: "Time", sample: <span className={styles.box}>3:30 pm</span> },
  {
    name: "File upload",
    sample: (
      <span className={`${styles.box} ${styles.drop}`}>
        <FiUploadCloud /> Up to {MAX_FILE_SIZE_MB} MB
      </span>
    ),
  },
];

const SAMPLE_ANSWERS = [
  { option: "Thursday", count: 9 },
  { option: "Friday", count: 6 },
  { option: "Wednesday", count: 3 },
];

const WAYS_TO_READ = [
  { name: "All responses", text: "every answer on one page" },
  { name: "Summary", text: "a chart for each choice question" },
  { name: "Question", text: "everyone’s answer to one question" },
  { name: "Individual", text: "one person at a time" },
];

export function LandingPage({ isLoggedIn }: { isLoggedIn: boolean }) {
  const start = isLoggedIn ? (
    <ButtonLink to="/dashboard">Go to your forms</ButtonLink>
  ) : (
    <ButtonLink to="/signup">Create an account</ButtonLink>
  );

  return (
    <div className={styles.page}>
      <div className={styles.yellow}>
        <header className={styles.header}>
          <Link to="/" aria-label="Formion home">
            <Logo />
          </Link>
          <nav>
            {!isLoggedIn && (
              <Link to="/login" className={styles.login}>
                Log in
              </Link>
            )}
            {start}
          </nav>
        </header>

        <main className={styles.hero}>
          <div className={styles.intro}>
            <h1>
              <span>Make a form,</span> <span>share the link,</span>{" "}
              <span>read the answers.</span>
            </h1>
            <p>
              Formion is a form builder for sign-ups, surveys, applications and
              anything else you need to ask people.
            </p>
            <div className={styles.actions}>
              {start}
              {!isLoggedIn && (
                <ButtonLink to="/login" look="quiet">
                  Log in
                </ButtonLink>
              )}
            </div>
          </div>
          <LiveDemo />
        </main>
      </div>

      <section className={styles.build}>
        <div>
          <h2>Write the questions, then drag them into order</h2>
          <p>
            Give each question a name, a hint and a type. Switch on Required for
            the ones people can’t skip. Questions and their options both move by
            dragging.
          </p>
        </div>
        <div className={styles.editor} aria-hidden>
          <div className={styles.card}>
            <FiMove />
            <span>
              <strong>Your name</strong>
              Short answer
            </span>
            <span className={styles.required}>
              Required <i data-on />
            </span>
          </div>
          <div className={`${styles.card} ${styles.lifted}`}>
            <FiMove />
            <span>
              <strong>Which day works best?</strong>
              Multiple choice
            </span>
            <span className={styles.required}>
              Required <i data-on />
            </span>
          </div>
          <div className={styles.card}>
            <FiMove />
            <span>
              <strong>Anything we should know?</strong>
              Checkboxes
            </span>
            <span className={styles.required}>
              Required <i />
            </span>
          </div>
        </div>
      </section>

      <section className={styles.types}>
        <h2>Nine kinds of question</h2>
        <ul>
          {FIELD_TYPES.map(({ name, sample }) => (
            <li key={name}>
              <strong>{name}</strong>
              <span aria-hidden>{sample}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className={styles.blue}>
        <div>
          <h2>Send one link. The answers come back sorted.</h2>
          <p>
            Every form has its own page. People open the link and answer. They
            don’t need an account, and only you can see the responses.
          </p>
          <p className={styles.link} aria-hidden>
            <FiLink /> /forms/k3V9xQ2mTz7a
          </p>
          <ul className={styles.ways}>
            {WAYS_TO_READ.map(({ name, text }) => (
              <li key={name}>
                <strong>{name}</strong>: {text}
              </li>
            ))}
          </ul>
        </div>
        <figure className={styles.results}>
          <h3>Which day works best?</h3>
          {SAMPLE_ANSWERS.map(({ option, count }) => (
            <div key={option}>
              <span>{option}</span>
              <span>{count}</span>
              <i style={{ width: `${(count / 9) * 100}%` }} />
            </div>
          ))}
          <figcaption>Sample answers from 18 people</figcaption>
        </figure>
      </section>

      <section className={styles.end}>
        <h2>What do you want to ask?</h2>
        {start}
      </section>

      <footer className={styles.footer}>
        <Logo />
        <span>Forms you can share with a link.</span>
      </footer>
    </div>
  );
}
