import {
  calcEconomy,
  calcStrikeRate,
  extractYouTubeId,
  formatBallLabel,
  formatInningsScore,
  formatNrr,
  formatOvers,
  formatTeamScore,
  teamInitials,
} from '../src/utils/cricket';

describe('cricket utils', () => {
  it('formats overs correctly', () => {
    expect(formatOvers(0)).toBe('0.0');
    expect(formatOvers(5)).toBe('0.5');
    expect(formatOvers(6)).toBe('1.0');
    expect(formatOvers(52)).toBe('8.4');
  });

  it('calculates strike rate and economy safely on zero balls', () => {
    expect(calcStrikeRate(0, 0)).toBe('0.0');
    expect(calcStrikeRate(44, 25)).toBe('176.0');
    expect(calcEconomy(0, 0)).toBe('0.0');
    expect(calcEconomy(18, 11)).toBe('9.8');
  });

  it('formats NRR and team initials', () => {
    expect(formatNrr(1.24)).toBe('+1.24');
    expect(formatNrr(-0.48)).toBe('-0.48');
    expect(teamInitials('Harbour Tigers')).toBe('HT');
    expect(teamInitials('Royals')).toBe('ROY');
  });

  it('formats recent ball chips accurately', () => {
    expect(formatBallLabel({total: 0, balls: 1})).toBe('•');
    expect(formatBallLabel({total: 4, batRuns: 4, balls: 2})).toBe('4');
    expect(formatBallLabel({total: 0, wicket: 'caught', balls: 3})).toBe('W');
    expect(formatBallLabel({total: 4, extra: 'wide', balls: 3})).toBe('Wd+3');
    expect(formatBallLabel({total: 5, extra: 'noBall', balls: 3})).toBe('Nb+4');
    expect(formatBallLabel({total: 2, extra: 'legBye', balls: 4})).toBe('2LB');
  });

  it('extracts valid YouTube video IDs only', () => {
    expect(extractYouTubeId('https://youtu.be/AbC123XyZ01')).toBe('AbC123XyZ01');
    expect(extractYouTubeId('https://www.youtube.com/watch?v=AbC123XyZ01')).toBe(
      'AbC123XyZ01',
    );
    expect(extractYouTubeId('https://youtube.com/live/AbC123XyZ01')).toBe(
      'AbC123XyZ01',
    );
    expect(extractYouTubeId('https://evil.test/watch?v=AbC123XyZ01')).toBeNull();
  });

  it('formats innings and team scores safely from innings history', () => {
    expect(formatInningsScore({ runs: 128, wickets: 3, balls: 86 })).toBe(
      '128/3 (14.2)',
    );
    expect(formatTeamScore(undefined, 1)).toBeNull();
    expect(formatTeamScore([], 1)).toBeNull();
    const innings = [
      { team: 1, runs: 100, wickets: 5, balls: 60 },
      { team: 2, runs: 88, wickets: 4, balls: 54 },
      { team: 1, runs: 14, wickets: 0, balls: 6 },
    ] as any;
    expect(formatTeamScore(innings, 1)).toBe('14/0 (1.0)');
    expect(formatTeamScore(innings, 2)).toBe('88/4 (9.0)');
    expect(formatTeamScore(innings, 9)).toBeNull();
  });
});
