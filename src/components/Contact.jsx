import { profile } from '../data/profile';
import Section from './Section';
import { Ext, prettyUrl } from './ui';

export function ContactBody() {
  const rows = [
    ['github', profile.links.github],
    profile.linkedin && ['linkedin', profile.linkedin],
    profile.email && ['email', `mailto:${profile.email}`, profile.email],
    ['coffee', profile.links.coffee],
    ['source', profile.links.source],
  ].filter(Boolean);
  return (
    <div className="contact">
      <dl className="kv kv--links">
        {rows.map(([k, href, text]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd>
              {href.startsWith('mailto:') ? <a href={href}>{text}</a> : <Ext href={href}>{prettyUrl(href)}</Ext>}
            </dd>
          </div>
        ))}
      </dl>
      <p>
        A project, a question, or just want to say hi? GitHub and LinkedIn are the best places to find me. And if this page made
        you smile, a coffee is always welcome.
      </p>
    </div>
  );
}

export default function Contact() {
  return (
    <Section id="contact" cmd="cat contact.txt" label="Contact">
      <ContactBody />
    </Section>
  );
}
