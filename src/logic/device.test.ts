import { currentDevice, remoteHostFor, REMOTE_APPS } from './device';

describe('9.1 currentDevice', () => {
  it('ohne remote → own; ag-pc → remote', () => {
    expect(currentDevice({ remote: null })).toEqual({ kind: 'own' });
    expect(currentDevice({ remote: { host: 'ag-pc', cwd: '/home/ag', killed: [], granted: [] } })).toEqual({ kind: 'remote', host: 'ag-pc' });
  });

  it('REMOTE_APPS und remoteHostFor: nur Apps auf dem fremden Rechner', () => {
    expect([...REMOTE_APPS]).toEqual(['terminal', 'dateien', 'netzkarte', 'kryptolabor', 'postfach']);
    const s = { remote: { host: 'kiste-pc' as const, cwd: '/', killed: [], granted: [] } };
    expect(remoteHostFor(s, 'terminal')).toBe('kiste-pc');
    expect(remoteHostFor(s, 'mail')).toBeNull();
    expect(remoteHostFor({ remote: null }, 'terminal')).toBeNull();
  });
});
