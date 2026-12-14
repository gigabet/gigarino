'use client'

import { useQuery } from '@tanstack/react-query'
import { motion } from 'motion/react'
import { recentGamesQuery } from '@/app/casino/context'
import { GameCard } from '@/app/casino/game-section'
import { useT, useUser } from '@/context/providers'

/** Signed-in players get their last games back at the top of the lobby. */
export default function RecentlyPlayed() {
  const t = useT()
  const { user } = useUser()
  const { data: games } = useQuery({
    queryKey: ['recent-games', user?.id],
    queryFn: recentGamesQuery,
    enabled: !!user,
  })

  if (!user || !games?.length) return null

  return (
    <section className='relative pt-12 sm:pt-20'>
      <div className='mx-auto max-w-360 px-6 lg:px-8'>
        <h2 className='font-display mb-10 text-2xl font-bold sm:text-3xl'>
          {t('Recently Played')}
        </h2>
        <div className='grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4'>
          {games.map((game, index) => (
            <motion.div
              key={game.uuid}
              initial={{ opacity: 0, y: 32, z: 1 }}
              whileInView={{ opacity: 1, y: 0, z: 1 }}
              transition={{ duration: 0.5, delay: index * 0.05 }}
              viewport={{ once: true }}
            >
              <GameCard game={game} />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
