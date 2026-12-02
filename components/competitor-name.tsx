/** "Jessika Ponchet" -> "J. Ponchet"; doubles ("A B/C D") are shortened per player. Names we can't
 * parse confidently ("Ponchet, Jessika", single words) are left alone. */
function shortenPlayer(name: string) {
  if (name.includes(',')) return name
  const [first, ...rest] = name.trim().split(/\s+/)
  if (!first || rest.length === 0) return name
  return `${first[0]}. ${rest.join(' ')}`
}

/** Team/player name for list rows. Tennis names are long and the surname is what identifies the
 * player, so on phones they collapse to initial + surname to leave room for the score and odds. */
export function CompetitorName(props: { sport: string; name: string }) {
  if (props.sport !== 'tennis') return <span className='truncate'>{props.name}</span>

  const short = props.name.split('/').map(shortenPlayer).join('/')
  if (short === props.name) return <span className='truncate'>{props.name}</span>

  return (
    <span className='truncate'>
      <span className='max-sm:hidden'>{props.name}</span>
      <span className='sm:hidden'>{short}</span>
    </span>
  )
}
