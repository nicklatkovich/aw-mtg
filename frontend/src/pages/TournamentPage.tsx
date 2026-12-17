import { Format, TournamentResultDTO } from '@dtos';
import { useParams, Link } from 'react-router-dom';
import { WithJsonData } from '@frontend/components/WithJsonDataComponent';
import DeckComponent from '@frontend/components/Deck/DeckComponent';
import FormatComponent from '@frontend/components/FormatComponent';

const TournamentPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  if (!id) return null;
  const melee = /^[1-9]\d*$/.test(id) ? `https://melee.gg/Tournament/View/${id}` : null;

  return (
    <>
      {/* <h1>Event [{id}]</h1> */}
      <WithJsonData<TournamentResultDTO> url={`${import.meta.env.BASE_URL}data/tournaments/${id}.json`}>
        {(data) => {
          const rounds = Math.max(...data.standings.map((s) => s.rounds?.length ?? 0));
          const displayMatchRecord = data.standings.some((s) => s.match_record);
          const displayGameRecord = data.standings.some((s) => s.game_record);
          const displayDecks = !data.hide_decks && data.standings.slice(1).some((s) => s.deck);
          const displayPoints = data.standings.some((s) => s.points > 0);
          const winnerDeck = data.standings[0]?.deck;
          const formatColumn = data.format === Format.TRIOS && data.standings.some((s) => s.format);
          return (
            <>
              {data.name ? <h1>{data.name}</h1> : null}
              <div>
                Date: <span className="date">{data.date}</span>
              </div>
              <div>
                Format: <FormatComponent value={data.format} />
              </div>
              <div>
                Players: <span className="number">{data.standings.length}</span>
              </div>
              {melee ? (
                <div>
                  <a href={melee} target="_blank" rel="noopener noreferrer">
                    {melee}
                  </a>
                </div>
              ) : null}
              {!data.hide_decks && !displayDecks && winnerDeck ? (
                <div style={{ marginTop: '16px' }}>
                  Winner deck: <DeckComponent deck={winnerDeck} />
                </div>
              ) : null}
              <div
                style={{
                  marginTop: 32,
                  gridTemplateColumns: [
                    'max-content',
                    'max-content',
                    ...(displayPoints ? ['max-content'] : []),
                    ...(formatColumn ? ['max-content'] : []),
                    ...(displayDecks ? ['max-content'] : []),
                    ...(displayMatchRecord ? ['max-content'] : []),
                    ...(displayGameRecord ? ['max-content'] : []),
                    ...Array.from({ length: rounds }, () => 'minmax(89px, 1fr)'),
                  ].join(' '),
                }}
                className={`grid-table ${data.format === Format.TRIOS ? 'trios-format' : ''}`}
              >
                <div style={{ display: 'contents' }}>
                  <div className="cell">Rank</div>
                  <div className="cell">Player</div>
                  {displayPoints ? <div className="cell">Points</div> : null}
                  {formatColumn ? <div className="cell">Format</div> : null}
                  {displayDecks ? <div className="cell">Deck</div> : null}
                  {displayMatchRecord ? <div className="cell">Match Record</div> : null}
                  {displayGameRecord ? <div className="cell">Game Record</div> : null}
                  {Array.from({ length: rounds }).map((_, i) => (
                    <div key={i.toString(10)} className={`cell`}>
                      {rounds > 9 ? 'R' : 'Round '}#{i + 1}
                    </div>
                  ))}
                </div>
                {data.standings.slice(0).map((s) => (
                  <div
                    key={s.rank}
                    style={{ display: 'contents' }}
                    className={s.rounds?.some((r) => r && typeof r === 'object' && r.deck) ? 'increased-height' : ''}
                  >
                    <div className="cell">{s.rank}</div>
                    <div className="cell left">
                      {s.player.id ? (
                        <Link to={`/player/${s.player.id}`}>{s.player.display_name}</Link>
                      ) : (
                        s.player.display_name
                      )}
                    </div>
                    {displayPoints ? <div className="cell">{s.points}</div> : null}
                    {formatColumn ? (
                      <div className="cell">{s.format ? <FormatComponent value={s.format} /> : '?'}</div>
                    ) : null}
                    {displayDecks ? (
                      <div className="cell left">
                        <DeckComponent deck={s.deck} />
                      </div>
                    ) : null}
                    {displayMatchRecord ? <div className="cell">{s.match_record}</div> : null}
                    {displayGameRecord ? <div className="cell">{s.game_record}</div> : null}
                    {Array.from({ length: rounds }).map((_, i) => {
                      let className = `cell column`;
                      const r = s.rounds?.[i];
                      if (!r) return <div className={className}>-</div>;
                      if (r === 'bye') return <div className={`${className} round--bye`}>bye</div>;
                      if (r.notFinished) className += ' round--not-finished';
                      else if (r.res === -1) className += ' round--lose';
                      else if (r.res === 0) className += ' round--draw';
                      else if (r.res === 1) className += ' round--win';
                      if (r.teamWin === true) className += ' round--team-win';
                      else if (r.teamWin === false) className += ' round--team-lose';
                      const record =
                        r.record ?? (r.res === -1 ? 'lose' : r.res === 0 ? (r.notFinished ? '-' : 'draw') : 'win');
                      return (
                        <div key={i.toString(10)} className={className}>
                          <span>
                            {r.pod === undefined ? r.vs : String.fromCharCode(64 + r.pod)}: {record}
                          </span>
                          {r.deck ? <DeckComponent deck={r.deck} multiline={true} /> : null}
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>
            </>
          );
        }}
      </WithJsonData>
    </>
  );
};

export default TournamentPage;
