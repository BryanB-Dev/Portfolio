import { about, now } from '../data/profile';
import Section from './Section';

export function AboutBody() {
  return (
    <div className="md">
      <p className="md__h1">
        <span className="c-accent" aria-hidden="true"># </span>About me
      </p>
      {about.map((p) => (
        <p key={p.slice(0, 20)}>{p}</p>
      ))}
      <p className="md__h2">
        <span className="c-accent" aria-hidden="true">## </span>Right now
      </p>
      <dl className="kv">
        {now.map(([k, v]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

export default function About() {
  return (
    <Section id="about" cmd="cat about.md" label="About me">
      <AboutBody />
    </Section>
  );
}
