import { useState } from "react";
import styles from "./LiveDemo.module.css";

const DAYS = ["Wednesday", "Thursday", "Friday"];
const FOODS = ["Vegetarian", "No nuts", "Gluten free"];

/** A small form to try. Whatever is filled in shows up on the pink copy. */
export function LiveDemo() {
  const [name, setName] = useState("Maya Okafor");
  const [day, setDay] = useState("Thursday");
  const [foods, setFoods] = useState(["Vegetarian"]);

  const toggleFood = (food: string) =>
    setFoods((foods) =>
      FOODS.filter((f) => (f === food ? !foods.includes(f) : foods.includes(f))),
    );

  return (
    <div className={styles.demo}>
      <section className={styles.white} aria-label="Sample form to try">
        <p className={styles.caption}>What people fill in</p>
        <h2>Team lunch</h2>
        <label className={styles.question}>
          Your name
          <input
            type="text"
            value={name}
            maxLength={40}
            autoComplete="off"
            onChange={(event) => setName(event.target.value)}
          />
        </label>
        <fieldset>
          <legend>Which day works best?</legend>
          {DAYS.map((option) => (
            <label key={option}>
              <input
                type="radio"
                name="demo-day"
                checked={day === option}
                onChange={() => setDay(option)}
              />
              {option}
            </label>
          ))}
        </fieldset>
        <fieldset>
          <legend>Anything we should know?</legend>
          {FOODS.map((option) => (
            <label key={option}>
              <input
                type="checkbox"
                checked={foods.includes(option)}
                onChange={() => toggleFood(option)}
              />
              {option}
            </label>
          ))}
        </fieldset>
      </section>

      <section className={styles.pink} aria-label="The answers you would see">
        <p className={styles.caption}>What you get</p>
        <h2>Team lunch</h2>
        <dl>
          <dt>Your name</dt>
          <dd>{name.trim() || "Left blank"}</dd>
          <dt>Which day works best?</dt>
          <dd>{day}</dd>
          <dt>Anything we should know?</dt>
          <dd>{foods.join(", ") || "Left blank"}</dd>
        </dl>
      </section>
    </div>
  );
}
