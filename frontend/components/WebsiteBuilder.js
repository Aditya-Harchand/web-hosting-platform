import { useEffect, useRef } from 'react';

export default function WebsiteBuilder({ onSave }) {
  const editorRef = useRef(null);
  const grapesRef = useRef(null);

  useEffect(() => {
    // Load GrapesJS dynamically
    const loadGrapesJS = async () => {
      if (typeof window !== 'undefined') {
        const grapesjs = (await import('grapesjs')).default;
        
        grapesRef.current = grapesjs.init({
          container: editorRef.current,
          height: '600px',
          width: 'auto',
          storageManager: false,
          blockManager: {
            appendTo: '#blocks',
            blocks: [
              {
                id: 'section',
                label: '<b>Section</b>',
                attributes: { class: 'gjs-block-section' },
                content: `<section>
                  <h1>Insert title here</h1>
                  <p>Lorem ipsum dolor sit amet</p>
                </section>`
              },
              {
                id: 'text',
                label: 'Text',
                content: '<div data-gjs-type="text">Insert your text here</div>'
              },
              {
                id: 'image',
                label: 'Image',
                select: true,
                content: { type: 'image' }
              },
              {
                id: 'button',
                label: 'Button',
                content: '<button class="btn">Click me</button>'
              }
            ]
          },
          styleManager: {
            appendTo: '#styles',
            sectors: [{
              name: 'Dimension',
              open: false,
              buildProps: ['width', 'min-height', 'padding'],
              properties: [{
                type: 'integer',
                name: 'The width',
                property: 'width',
                units: ['px', '%'],
                defaults: 'auto',
                min: 0
              }]
            }]
          }
        });
      }
    };

    loadGrapesJS();

    return () => {
      if (grapesRef.current) {
        grapesRef.current.destroy();
      }
    };
  }, []);

  const handleSave = () => {
    if (grapesRef.current) {
      const html = grapesRef.current.getHtml();
      const css = grapesRef.current.getCss();
      onSave({ html, css });
    }
  };

  return (
    <div className="website-builder">
      <div className="builder-toolbar bg-gray-800 text-white p-4 flex justify-between">
        <h3>Website Builder</h3>
        <button 
          onClick={handleSave}
          className="bg-blue-500 px-4 py-2 rounded hover:bg-blue-600"
        >
          Save & Deploy
        </button>
      </div>
      
      <div className="builder-content flex">
        <div id="blocks" className="w-64 bg-gray-100 p-4"></div>
        <div ref={editorRef} className="flex-1"></div>
        <div id="styles" className="w-64 bg-gray-100 p-4"></div>
      </div>
    </div>
  );
}