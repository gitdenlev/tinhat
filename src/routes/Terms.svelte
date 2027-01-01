<script>
  import DocsPage from '../components/DocsPage.svelte';

  const TERMS_PAGES = [
    {
      sections: [
        {
          heading: 'Acceptable Use & Fair Limits',
          paragraphs: [
            'You agree to use Tinhat only for lawful, legitimate sharing. You may not use the service to distribute malware, infringing material, or unlawful content.',
            'To keep the service fast and reliable for everyone, creating links is subject to fair daily limits and a maximum lifetime of 24 hours.'
          ]
        },
        {
          heading: 'Service Availability',
          paragraphs: [
            'Tinhat is provided on an "as is" and "as available" basis without warranties of any kind.'
          ]
        }
      ]
    },
    {
      sections: [
        {
          heading: 'No Recovery of Expired or Locked Secrets',
          paragraphs: [
            'Because messages are temporary and locked in your browser, we cannot recover secrets that have been opened, expired, lost their link key, or whose optional password has been forgotten.'
          ]
        },
        {
          heading: 'Limitation of Liability',
          paragraphs: [
            'Under no circumstances shall Tinhat be liable for any lost data or damages resulting from your use of or reliance on the service.'
          ]
        }
      ]
    }
  ];
</script>

<DocsPage title="Terms of Service" updatedAt="Updated Jan 2027" pages={TERMS_PAGES} />
