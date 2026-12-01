'use client'

export default function Page() {
  const updateBrochureContent = (frame: HTMLIFrameElement) => {
    const doc = frame.contentDocument
    if (!doc?.body) return

    // Keep the approved footer wording.
    const walker = doc.createTreeWalker(doc.body, NodeFilter.SHOW_TEXT)
    let node = walker.nextNode()

    while (node) {
      if (node.nodeValue?.includes('Digital brochure prototype')) {
        node.nodeValue = node.nodeValue.replace(
          'Digital brochure prototype',
          'Digital brochure'
        )
      }
      node = walker.nextNode()
    }

    // Certification update: reuse the existing card layout, without changing brochure assets.
    const certs = [
      ['KFC Gold', 'SNG/003/26'],
      ['KFC Silver', 'SNS/029/26'],
      ['GLOBALG.A.P. Option 3', '305901'],
      ['KS 1758 Part I', 'SNKS/029/26'],
    ]
    const certName = /KFC|Kenya Flower Council|GLOBAL\.?G\.?A\.?P|MPS|KS\s*1758/i
    const headings = Array.from(doc.querySelectorAll('h2,h3,h4,h5'))
    const certHeading = headings.find(el => /^(?:our\s+)?certifications?(?:\s*(?:&|and)\s*.*)?$/i.test(el.textContent?.trim() || ''))
    const scope = certHeading?.closest('section') || certHeading?.parentElement?.parentElement || doc.body
    const candidates = Array.from(scope.querySelectorAll('div,article,li'))
    const grid = candidates.find(el => {
      const children = Array.from(el.children)
      return children.length >= 2 && children.length <= 8 &&
        children.every(c => certName.test(c.textContent || '') && (c.textContent || '').length < 350) &&
        children.some(c => /KFC|Kenya Flower Council/i.test(c.textContent || '')) &&
        children.some(c => /GLOBAL|MPS/i.test(c.textContent || ''))
    })
    if (grid) {
      const sample = Array.from(grid.children).find(c => /KFC|Kenya Flower Council/i.test(c.textContent || '')) || grid.firstElementChild
      if (sample) {
        const updated = certs.map(([name, number]) => {
          const card = sample.cloneNode(true) as HTMLElement
          card.removeAttribute('id')
          for (const el of Array.from(card.querySelectorAll('[id]'))) el.removeAttribute('id')
          const title = card.querySelector('h2,h3,h4,h5,strong,b,[class*="title"],[class*="name"]')
          const detail = Array.from(card.querySelectorAll('p,small,span,div')).find(el => el !== title && !el.contains(title) && !title?.contains(el) && el.children.length === 0 && !!el.textContent?.trim())
          if (title && detail) {
            title.textContent = name
            detail.textContent = number
            for (const el of Array.from(card.querySelectorAll('p,small,span,div'))) {
              if (el !== title && el !== detail && !el.contains(title) && !el.contains(detail) && !title.contains(el) && !detail.contains(el) && el.children.length === 0 && el.textContent?.trim()) el.remove()
            }
          } else {
            const heading = doc.createElement('strong')
            heading.textContent = name
            const line = doc.createElement('div')
            line.textContent = number
            card.replaceChildren(heading, line)
          }
          for (const link of Array.from(card.querySelectorAll('a'))) link.removeAttribute('href')
          return card
        })
        grid.replaceChildren(...updated)
      }
    }

    const labels = Array.from(doc.querySelectorAll('.contact-label'))

    // Approved FOB Sales Agency - Kenya contact update.
    const fobLabel = labels.find(
      (el) =>
        el.textContent?.trim().toUpperCase() === 'FOB SALES AGENCY · KENYA'
    )

    const fobCard = fobLabel?.closest('.contact-card')
    if (fobCard) {
      fobCard.innerHTML = `
        <div class="contact-label">FOB SALES AGENCY · KENYA</div>
        <h3>Floragate Ltd</h3>
        <p style="font-style:normal">FOB sales and commercial support from Kenya.</p>
        <h4>Victoria Kungu</h4>
        <div style="color:#d8dae0;font-size:13px;line-height:1.7;font-weight:400">+25 728 210046</div>
        <a href="mailto:marketing@floragate.co.ke">marketing@floragate.co.ke</a>
      `
    }

    // Approved Holland Agency contact update.
    const hollandLabel = labels.find(
      (el) => el.textContent?.trim().toUpperCase() === 'HOLLAND AGENCY'
    )

    const hollandCard = hollandLabel?.closest('.contact-card')
    if (hollandCard) {
      hollandCard.innerHTML = `
        <div class="contact-label">HOLLAND AGENCY</div>
        <h3>Van der Deijl · The Netherlands</h3>
        <p>European sales, processing and distribution from Rijnsburg.</p>

        <div style="margin-top:16px">
          <h4 style="margin:0 0 6px">Jaap Snijer</h4>
          <div style="color:#d8dae0;font-size:13px;line-height:1.7">+31 6 15309923</div>
          <a href="mailto:sales@vanderdeijl.nl">sales@vanderdeijl.nl</a>
        </div>

        <div style="margin-top:16px">
          <h4 style="margin:0 0 6px">Rob Brussee</h4>
          <div style="color:#d8dae0;font-size:13px;line-height:1.7">+31 6 51610599</div>
          <a href="mailto:sales@vanderdeijl.nl">sales@vanderdeijl.nl</a>
        </div>
      `
    }
  }

  return (
    <main className="brochure-shell">
      <h1 className="sr-only">Equinox Flowers Digital Collection 2026</h1>
      <iframe
        className="brochure-frame"
        title="Equinox Flowers Digital Collection 2026"
        src="/equinox-brochure.html"
        onLoad={(event) => updateBrochureContent(event.currentTarget)}
      />
    </main>
  )
}
