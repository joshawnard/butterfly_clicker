import React, { useState } from 'react';

import { useGame } from '../useGame';
import { clearSave, exportSave, importSave } from '../game/save';
import { Font, GardenLook, TextSize, Theme } from '../game/state';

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
    <section className="card settings" data-testid="settings">
      <h2 className="card-title">Settings</h2>

      <label className="field">
        Theme{' '}
        <select
          value={state.settings.theme}
          onChange={(e) =>
            dispatch({ type: 'SET_THEME', value: e.target.value as Theme })
          }
        >
          <option value="auto">Auto (match your device)</option>
          <option value="light">Light</option>
          <option value="dark">Dark</option>
        </select>
      </label>

      <label className="field">
        Garden{' '}
        <select
          value={state.settings.gardenLook}
          onChange={(e) =>
            dispatch({
              type: 'SET_GARDEN_LOOK',
              value: e.target.value as GardenLook,
            })
          }
        >
          <option value="meadow">Wild meadow (default)</option>
          <option value="cards">Cards (one for each plot)</option>
        </select>
      </label>

      <label className="field">
        Font{' '}
        <select
          value={state.settings.font}
          onChange={(e) =>
            dispatch({ type: 'SET_FONT', value: e.target.value as Font })
          }
        >
          <option value="plain">Normal (default)</option>
          <option value="nunito">Nunito</option>
          <option value="atkinson">Atkinson (easiest to read)</option>
          <option value="fredoka">Fredoka (playful)</option>
          <option value="pixel">Pixel (retro)</option>
        </select>
      </label>

      <label className="field">
        Text size{' '}
        <select
          value={state.settings.textSize}
          onChange={(e) =>
            dispatch({
              type: 'SET_TEXT_SIZE',
              value: e.target.value as TextSize,
            })
          }
        >
          <option value="compact">Compact (default)</option>
          <option value="normal">Normal</option>
          <option value="large">Large</option>
          <option value="xlarge">Extra large</option>
        </select>
      </label>

      <label className="field">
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

      <h3 className="subhead">Export</h3>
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

      <h3 className="subhead">Import</h3>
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

      <h3 className="subhead">Danger zone</h3>
      {!confirmReset ? (
        <button
          className="btn-danger"
          onClick={() => setConfirmReset(true)}
          type="button"
        >
          Hard reset
        </button>
      ) : (
        <div
          className="confirm"
          role="alertdialog"
          aria-label="Confirm hard reset"
        >
          <p>This deletes your save and starts over. It can't be undone.</p>
          <button className="btn-danger" onClick={handleReset} type="button">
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
    </section>
  );
};

export default Settings;
