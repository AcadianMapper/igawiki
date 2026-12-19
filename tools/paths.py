"""Where IGAwiki data lives. Every generator imports this so file locations are set in one place.

Old flat names (used before the Dec 2026 reorganisation) map to the new files in data/.
"""
import os, glob
REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = os.path.join(REPO, 'data')
MATCHES = os.path.join(DATA, 'matches')

FILES = {
    'data.json': 'members-and-wc2034.json',
    'detail2.json': 'wc2034-details.json',
    'flags.json': 'flags.json',
    'extra.json': 'matches-2026-2046.json',
    'past.json': 'matches-1998-2025.json',
    'players.json': 'players.json',
    'gov.json': 'governance.json',
    'cross.json': 'cross-confederation.json',
    'hist.json': 'venues-and-officials.json',
    'mgr.json': 'coaches.json',
    'scorers.json': 'match-scorers.json',
    'dates.json': 'match-dates.json',
    'd/index.json': 'match-index.json',
    'd/home.json': 'home-stadiums.json',
}
COMP_DIR = {'wc': 'wc', 'cup': 'cup', 'qual': 'qual', 'reg': 'regional',
            'fr': 'friendlies', 'sr': 'series', 'ic': 'ic', 'gc': 'gc', 'ter': 'territorial'}


def P(old):
    """Path of a data file, given its old flat name (e.g. 'extra.json')."""
    return os.path.join(DATA, FILES[old])


def comp(key):
    """Path of one competition's match file, e.g. comp('reg12') -> data/matches/regional/reg12.json."""
    prefix = key.rstrip('0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ')
    while prefix and prefix not in COMP_DIR:
        prefix = prefix[:-1]
    d = os.path.join(MATCHES, COMP_DIR[prefix])
    os.makedirs(d, exist_ok=True)
    return os.path.join(d, key + '.json')


def all_comps():
    """Every competition match file."""
    return sorted(glob.glob(os.path.join(MATCHES, '*', '*.json')))
