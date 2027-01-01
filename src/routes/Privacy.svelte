<script>
  import DocsPage from '../components/DocsPage.svelte';

  const PRIVACY_PAGES = [
    {
      sections: [
        {
          heading: 'Private by Default & No Accounts',
          paragraphs: [
            'Tinhat requires no email, no account password, no nicknames, and no registration. Every secret link you create is completely anonymous.'
          ]
        },
        {
          heading: 'Temporary Encrypted Storage',
          paragraphs: [
            'Messages are encrypted on your device before they are sent, and the unlock key stays in the link and never reaches us. The locked copy is stored temporarily (from 5 minutes up to 24 hours, 1 hour by default) in memory or in our Upstash database, and is permanently deleted as soon as it is opened or expires.',
            'We never store your readable message or unlock key. Our hosting provider may keep basic visit logs (IP address, time, and page address).'
          ]
        }
      ]
    },
    {
      sections: [
        {
          heading: 'Optional Link Passwords',
          paragraphs: [
            'When you add a password to a link, that password is used only inside your browser to lock the message. It is never sent to us, never logged, and cannot be viewed or recovered by anyone on our side.'
          ]
        },
        {
          heading: 'Links Cannot Be Canceled',
          paragraphs: [
            'Once a secret link is created, it cannot be canceled remotely. If you send a link to the wrong person, it stays active until it is opened once or its timer runs out.'
          ]
        }
      ]
    },
    {
      sections: [
        {
          heading: 'No Tracking',
          paragraphs: [
            'We do not use advertising cookies, third-party trackers, or personal analytics.'
          ]
        },
        {
          heading: 'Spam Protection',
          paragraphs: [
            'To protect the service from spam, we limit how many links can be created per day using temporary, scrambled IDs that cannot be reversed back to your IP address or device. They are never linked to your messages and clear automatically within 24 hours.',
            'We also use one strictly necessary cookie with a random anonymous ID to enforce this daily limit. It expires after 24 hours and is never tied to any message.'
          ]
        }
      ]
    }
  ];
</script>

<DocsPage title="Privacy Policy" updatedAt="Updated Jan 2027" pages={PRIVACY_PAGES} />
