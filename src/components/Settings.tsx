import React, { useState } from 'react';

import { useGame } from '../useGame';
import { clearSave, exportSave, importSave } from '../game/save';

const Settings = () => {
  const { state, dispatch, save } = useGame();
  const [exported, setExported] = useState('');
  const [importText, setImportText] = useState('');
  const [message, setMessage] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);

  const handleImport = () => {
    try {
      dispatch({ type: 'LOAD', state: importSave(importText) });
      setImportText('');
      setMessage('Save imported.');
    } catch {
      setMessage("That doesn't look like a Butterfly Garden save.");
    }
  };

  const handleReset = () => {
    clearSave();
    dispatch({ type: 'RESET' });
    setConfirmReset(false);
    setMessage('Started a new garden.');
  };

  return (
    <details className="panel settings" data-testid="settings">
      <summary>Settings</summary>

      <label>
        Numbers{' '}
        <select
          value={state.settings.numberFormat}
          onChange={(e) =>
            dispatch({
              type: 'SET_NUMBER_FORMAT',
              value: e.target.value as 'short' | 'full',
            })
          }
        >
          <option value="short">Short (12.3K)</option>
          <option value="full">Full (12,345)</option>
        </select>
      </label>

      <h4>Export</h4>
      <button onClick={() => setExported(exportSave(state))} type="button">
        Export save
      </button>
      {exported && (
        <textarea
          aria-label="Exported save"
          readOnly
          rows={3}
          value={exported}
        />
      )}

      <h4>Import</h4>
      <textarea
        aria-label="Save to import"
        onChange={(e) => setImportText(e.target.value)}
        placeholder="Paste an exported save"
        rows={3}
        value={importText}
      />
      <button
        disabled={!importText.trim()}
        onClick={handleImport}
        type="button"
      >
        Import save
      </button>

      <h4>Danger zone</h4>
      {!confirmReset ? (
        <button onClick={() => setConfirmReset(true)} type="button">
          Hard reset
        </button>
      ) : (
        <div role="alertdialog" aria-label="Confirm hard reset">
          <p>This deletes your save and starts over. It can't be undone.</p>
          <button onClick={handleReset} type="button">
            Yes, delete everything
          </button>{' '}
          <button onClick={() => setConfirmReset(false)} type="button">
            Cancel
          </button>
        </div>
      )}

      {message && <p role="status">{message}</p>}

      <p>
        <button onClick={save} type="button">
          Save now
        </button>
      </p>
    </details>
  );
};

export default Settings;
