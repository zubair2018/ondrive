import Founder from '../components/Founder'
import { Reveal } from '../components/Motion'
export default function About() {
  return (<>
    <section className="container section narrow-text">
      <Reveal><span className="eyebrow">About OnDrive</span><h1>Bats made by people who know the willow.</h1>
        <p className="lead-sm">OnDrive is a cricket brand rooted in Kashmir. We make bats for every level of the game: tennis-ball bats for the street, Kashmiri willow for the season, and English willow for those who want the best.</p>
        <p className="lead-sm">Every bat is graded by hand, so the grade on the label is the grade in your hands.</p></Reveal>
    </section>
    <Founder />
  </>)
}
