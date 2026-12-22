import React, { useEffect, useState } from 'react';
import ForgeReconciler, {
  Text,
  Button,
  Heading,
  Lozenge,
  Stack,
  Inline,
  Strong,
  Textfield,
  Box,
} from '@forge/react';
import { invoke } from '@forge/bridge';

const DecisionRow = ({ d }) => (
  <Box paddingBlock="small">
    <Inline space="xsmall">
      <Lozenge appearance={d.polarity === 'reject' ? 'removed' : 'success'}>
        {d.polarity === 'reject' ? 'DECIDED AGAINST' : 'DECIDED'}
      </Lozenge>
      {d.issueKey ? <Text><Strong>{d.issueKey}</Strong></Text> : null}
      {(d.contradicts || []).length > 0 ? <Lozenge appearance="inprogress">CONFLICTED</Lozenge> : null}
    </Inline>
    <Text>"{d.statement}"</Text>
    <Text>
      {d.createdAt ? d.createdAt.slice(0, 10) : ''}
      {d.author ? ` — ${d.author}` : ''}
      {d.keywords?.length ? ` · context: ${d.keywords.join(', ')}` : ''}
      {d.source ? ` · captured from ${d.source}` : ''}
    </Text>
  </Box>
);

const App = () => {
  const [data, setData] = useState(null);
  const [query, setQuery] = useState('');

  const load = (q = '') => invoke('getDecisionLog', { query: q }).then(setData).catch(() => setData({ error: true }));
  useEffect(() => { load(); }, []);

  if (!data) return <Text>Loading decision log…</Text>;
  if (data.error) return <Text>Could not load the decision log.</Text>;

  return (
    <Stack space="medium">
      <Heading size="large">Precedent — team decision memory</Heading>
      <Text>{data.total} decisions captured · {data.conflictCount} in conflict</Text>
      <Inline space="small">
        <Textfield
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search precedents — e.g. why did we decide Okta?"
        />
        <Button onClick={() => load(query)}>Search</Button>
      </Inline>
      {data.decisions.length === 0 ? (
        <Text>No matching decisions. Decisions are captured automatically from Jira comments that contain decision language — or record them from the issue panel.</Text>
      ) : (
        data.decisions.map((d) => <DecisionRow key={d.id} d={d} />)
      )}
    </Stack>
  );
};

ForgeReconciler.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
