import React, { useEffect, useState } from 'react';
import ForgeReconciler, {
  Text,
  Button,
  Strong,
  Inline,
  Lozenge,
  Stack,
  Heading,
  TextArea,
  RadioGroup,
  useProductContext,
  Box,
} from '@forge/react';
import { invoke } from '@forge/bridge';

const Polarity = ({ polarity }) => (
  <Lozenge appearance={polarity === 'reject' ? 'removed' : 'success'}>
    {polarity === 'reject' ? 'DECIDED AGAINST' : 'DECIDED'}
  </Lozenge>
);

const DecisionCard = ({ d }) => (
  <Box paddingBlock="xsmall">
    <Inline space="xsmall">
      <Polarity polarity={d.polarity} />
      {d.issueKey ? <Text><Strong>{d.issueKey}</Strong></Text> : null}
      {(d.contradicts || []).length > 0 ? <Lozenge appearance="inprogress">CONFLICTED</Lozenge> : null}
    </Inline>
    <Text>"{d.statement}"</Text>
  </Box>
);

const App = () => {
  const [data, setData] = useState(null);
  const [draft, setDraft] = useState('');
  const [polarity, setPolarity] = useState('affirm');
  const [saving, setSaving] = useState(false);
  const ctx = useProductContext();
  const issueKey = ctx?.extension?.issue?.key;

  const load = () => invoke('getIssuePanelData').then(setData).catch(() => setData({ error: true }));
  useEffect(() => { load(); }, []);

  if (!data) return <Text>Loading precedents…</Text>;
  if (data.error) return <Text>Could not load decision data.</Text>;

  const save = async () => {
    setSaving(true);
    await invoke('addManualDecision', { statement: draft, polarity, issueKey });
    setDraft('');
    setSaving(false);
    load();
  };

  return (
    <Stack space="medium">
      <Heading size="small">Precedents for this issue</Heading>
      {data.linked.length === 0 ? (
        <Text>No decisions recorded on this issue yet.</Text>
      ) : (
        data.linked.map((d) => <DecisionCard key={d.id} d={d} />)
      )}

      {data.related.length > 0 ? (
        <>
          <Heading size="small">Related decisions elsewhere</Heading>
          {data.related.map((d) => (
            <Box key={d.id}>
              <DecisionCard d={d} />
              <Text>Shared context: {d.shared.join(', ')}</Text>
            </Box>
          ))}
        </>
      ) : null}

      <Heading size="small">Record a decision</Heading>
      <TextArea
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        placeholder='e.g. "We decided to use Okta for SSO" or "Decided against SAML"'
      />
      <RadioGroup
        name="polarity"
        value={polarity}
        onChange={(v) => setPolarity(v)}
        options={[
          { label: 'Affirmative — we decided to', value: 'affirm' },
          { label: 'Rejection — we decided against', value: 'reject' },
        ]}
      />
      <Inline space="small">
        <Button onClick={save} isDisabled={saving || !draft.trim()}>
          {saving ? 'Saving…' : 'Record decision'}
        </Button>
      </Inline>
      <Text>{data.stats.total} decisions captured · {data.stats.contradictions} in conflict</Text>
    </Stack>
  );
};

ForgeReconciler.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
