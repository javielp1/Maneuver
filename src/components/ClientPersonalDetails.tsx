import { Text } from 'react-native';
import type { Client } from '@/data/models';
import { sharedStyles } from '@/styles/theme';
import { DetailSection } from './DetailSection';

export function ClientPersonalDetails({ client }: { client: Client }) {
  return (
    <DetailSection icon="person-outline" title="Personal details" summary="Email, phone and membership">
      <Text selectable style={sharedStyles.detailText}>{client.email}</Text>
      <Text selectable style={sharedStyles.detailText}>{client.phoneNumber}</Text>
      <Text style={sharedStyles.bodyText}>Joined {client.dateJoined}</Text>
    </DetailSection>
  );
}
