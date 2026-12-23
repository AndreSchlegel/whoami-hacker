import { currentDevice, REMOTE_APPS } from './device';

describe('9.1 currentDevice', () => {
  it('ohne remote → own; ag-pc → remote', () => {
    expect(currentDevice({ remote: null })).toEqual({ kind: 'own' });
    expect(currentDevice({ remote: { host: 'ag-pc', cwd: '/home/ag', killed: [], granted: [] } })).toEqual({ kind: 'remote', host: 'ag-pc' });
  });

  it('REMOTE_APPS: alles, was auf dem fremden Rechner läuft', () => {
    expect([...REMOTE_APPS]).toEqual(['terminal', 'dateien', 'netzkarte', 'kryptolabor', 'postfach']);
  });
});
