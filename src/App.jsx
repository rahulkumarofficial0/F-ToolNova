
import { useState } from 'react'
import WordCounter from './tools/WordCounter'
import CaseConverter from './tools/CaseConverter'
import TextRepeater from './tools/TextRepeater'
import TextReverser from './tools/TextReverser'
import LoremIpsumGenerator from './tools/LoremIpsumGenerator'
import JSONFormatter from './tools/JSONFormatter'
import Base64Encoder from './tools/Base64Encoder'
import Base64Decoder from './tools/Base64Decoder'
import URLEncoder from './tools/URLEncoder'
import UUIDGenerator from './tools/UUIDGenerator'
import QRCodeGenerator from './tools/QRCodeGenerator'
import PasswordGenerator from './tools/PasswordGenerator'
import AgeCalculator from './tools/AgeCalculator'
import PercentageCalculator from './tools/PercentageCalculator'
import UnitConverter from './tools/UnitConverter'
import ImageCompressor from './tools/ImageCompressor'
import ImageResizer from './tools/ImageResizer'
import ImageConverter from './tools/ImageConverter'
import ImageCropper from './tools/ImageCropper'
import ImageToBase64 from './tools/ImageToBase64'
import PDFMerger from './tools/PDFMerger'
import PDFSplitter from './tools/PDFSplitter'
import PDFCompressor from './tools/PDFCompressor'
import PDFToImage from './tools/PDFToImage'
import ImageToPDF from './tools/ImageToPDF'
import About from './About'
import Contact from './Contact'
import PrivacyPolicy from './PrivacyPolicy'
import TermsConditions from './TermsConditions'
import './App.css'

const categories = [
  { name: 'Image Tools', icon: '🖼️', count: 5 },
  { name: 'PDF Tools', icon: '📄', count: 5 },
  { name: 'Text Tools', icon: '✍️', count: 5 },
  { name: 'Developer Tools', icon: '💻', count: 5 },
  { name: 'Utility Tools', icon: '⚡', count: 5 },
]

const tools = [
  { name: 'Image Compressor', icon: '🗜️', category: 'Image Tools', desc: 'Compress images without losing quality.' },
  { name: 'Image Resizer', icon: '📐', category: 'Image Tools', desc: 'Resize images to your preferred dimensions.' },
  { name: 'Image Converter', icon: '🔄', category: 'Image Tools', desc: 'Convert images between popular formats.' },
  { name: 'Image Cropper', icon: '✂️', category: 'Image Tools', desc: 'Crop images easily and precisely.' },
  { name: 'Image to Base64', icon: '🧩', category: 'Image Tools', desc: 'Convert images into Base64 text.' },

  { name: 'PDF Merger', icon: '📚', category: 'PDF Tools', desc: 'Combine multiple PDF files.' },
  { name: 'PDF Splitter', icon: '✂️', category: 'PDF Tools', desc: 'Split PDF documents into pages.' },
  { name: 'PDF Compressor', icon: '🗜️', category: 'PDF Tools', desc: 'Reduce PDF file size.' },
  { name: 'PDF to Image', icon: '🖼️', category: 'PDF Tools', desc: 'Convert PDF pages into images.' },
  { name: 'Image to PDF', icon: '📑', category: 'PDF Tools', desc: 'Create PDF files from images.' },

  { name: 'Word Counter', icon: '🔢', category: 'Text Tools', desc: 'Count words, characters and sentences.' },
  { name: 'Case Converter', icon: '🔠', category: 'Text Tools', desc: 'Change text case instantly.' },
  { name: 'Text Repeater', icon: '🔁', category: 'Text Tools', desc: 'Repeat text as many times as needed.' },
  { name: 'Text Reverser', icon: '↩️', category: 'Text Tools', desc: 'Reverse text with one click.' },
  { name: 'Lorem Ipsum Generator', icon: '📝', category: 'Text Tools', desc: 'Generate placeholder text.' },

  { name: 'JSON Formatter', icon: '⚙️', category: 'Developer Tools', desc: 'Format and validate JSON data.' },
  { name: 'Base64 Encoder', icon: '🔐', category: 'Developer Tools', desc: 'Encode text into Base64.' },
  { name: 'Base64 Decoder', icon: '🔓', category: 'Developer Tools', desc: 'Decode Base64 into readable text.' },
  { name: 'URL Encoder', icon: '🔗', category: 'Developer Tools', desc: 'Encode URLs and special characters.' },
  { name: 'UUID Generator', icon: '🆔', category: 'Developer Tools', desc: 'Generate unique identifiers.' },

  { name: 'QR Code Generator', icon: '▦', category: 'Utility Tools', desc: 'Create QR codes from text and links.' },
  { name: 'Password Generator', icon: '🔑', category: 'Utility Tools', desc: 'Generate secure random passwords.' },
  { name: 'Age Calculator', icon: '🎂', category: 'Utility Tools', desc: 'Calculate age from date of birth.' },
  { name: 'Percentage Calculator', icon: '％', category: 'Utility Tools', desc: 'Calculate percentages easily.' },
  { name: 'Unit Converter', icon: '📏', category: 'Utility Tools', desc: 'Convert common measurement units.' },
]

const toolComponents = {
  'Word Counter': WordCounter,
  'Case Converter': CaseConverter,
  'Text Repeater': TextRepeater,
  'Text Reverser': TextReverser,
  'Lorem Ipsum Generator': LoremIpsumGenerator,
  'JSON Formatter': JSONFormatter,
  'Base64 Encoder': Base64Encoder,
  'Base64 Decoder': Base64Decoder,
  'URL Encoder': URLEncoder,
  'UUID Generator': UUIDGenerator,
  'QR Code Generator': QRCodeGenerator,
  'Password Generator': PasswordGenerator,
  'Age Calculator': AgeCalculator,
  'Percentage Calculator': PercentageCalculator,
  'Unit Converter': UnitConverter,
  'Image Compressor': ImageCompressor,
  'Image Resizer': ImageResizer,
  'Image Converter': ImageConverter,
  'Image Cropper': ImageCropper,
  'Image to Base64': ImageToBase64,
  'PDF Merger': PDFMerger,
  'PDF Splitter': PDFSplitter,
  'PDF Compressor': PDFCompressor,
  'PDF to Image': PDFToImage,
  'Image to PDF': ImageToPDF,
}

function App() {
  const [search, setSearch] = useState('')
  const [activeCategory, setActiveCategory] = useState('All Tools')
  const [activeTool, setActiveTool] = useState(null)
  const [activePage, setActivePage] = useState('home')

  const goToPage = (page) => {
    setActiveTool(null)
    setActivePage(page)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const goToSection = (sectionId) => {
    setActiveTool(null)
    setActivePage('home')

    setTimeout(() => {
      document.getElementById(sectionId)?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      })
    }, 100)
  }

  const filteredTools = tools.filter(tool => {
    const query = search.trim().toLowerCase()

    const matchesSearch =
      tool.name.toLowerCase().includes(query) ||
      tool.desc.toLowerCase().includes(query) ||
      tool.category.toLowerCase().includes(query)

    const matchesCategory =
      activeCategory === 'All Tools' ||
      tool.category === activeCategory

    return matchesSearch && matchesCategory
  })

  const handleSearch = (value) => {
    setSearch(value)
    setActiveCategory('All Tools')
  }

  const handleCategory = (category) => {
    setSearch('')
    setActiveCategory(category)
  }

  const clearFilters = () => {
    setSearch('')
    setActiveCategory('All Tools')
  }

  const openTool = (tool) => {
    if (toolComponents[tool.name]) {
      setActiveTool(tool.name)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } else {
      alert(`${tool.name} is coming soon!`)
    }
  }

  if (activeTool) {
    const ActiveToolComponent = toolComponents[activeTool]

    if (ActiveToolComponent) {
      return (
        <div className="app">
          <button
            onClick={() => setActiveTool(null)}
            style={{
              margin: '25px',
              padding: '12px 22px',
              background: '#6841ca',
              color: '#ffffff',
              border: 'none',
              borderRadius: '9px',
              cursor: 'pointer',
              fontWeight: '600',
              fontSize: '14px'
            }}
          >
            ← Back to ToolNova
          </button>

          <ActiveToolComponent />
        </div>
      )
    }
  }

  return (
    <div className="app">
      <header className="navbar">
        <button
          onClick={() => goToPage('home')}
          className="brand"
          style={{ border: 'none', background: 'none', cursor: 'pointer' }}
        >
          <span className="brand-icon">T</span>
          Tool<span>Nova</span>
        </button>

        <nav className="nav-links">
          <a href="#home" onClick={(event) => {
            event.preventDefault()
            goToPage('home')
          }}>
            Home
          </a>

          <a href="#categories" onClick={(event) => {
            event.preventDefault()
            goToSection('categories')
          }}>
            Categories
          </a>

          <a href="#tools" onClick={(event) => {
            event.preventDefault()
            goToSection('tools')
          }}>
            Explore Tools
          </a>

          <a href="#about" onClick={(event) => {
            event.preventDefault()
            goToPage('about')
          }}>
            About
          </a>

          <a href="#contact" onClick={(event) => {
            event.preventDefault()
            goToPage('contact')
          }}>
            Contact
          </a>

          <a href="#privacy" onClick={(event) => {
            event.preventDefault()
            goToPage('privacy')
          }}>
            Privacy Policy
          </a>

          <a href="#terms" onClick={(event) => {
            event.preventDefault()
            goToPage('terms')
          }}>
            Terms & Conditions
          </a>
        </nav>

        <a
          href="#tools"
          className="nav-button"
          onClick={(event) => {
            event.preventDefault()
            goToSection('tools')
          }}
        >
          Explore Tools ↗
        </a>
      </header>

      {activePage === 'contact' ? (
        <main>
          <Contact />
        </main>
      ) : activePage === 'privacy' ? (
        <main>
          <PrivacyPolicy />
        </main>
      ) : activePage === 'terms' ? (
        <main>
          <TermsConditions />
        </main>
      ) : activePage === 'about' ? (
        <main>
          <About />
        </main>
      ) : (
        <>
          <main>
            <section className="hero-section" id="home">
              <div className="hero-content">
                <div className="hero-badge">✨ YOUR SMART DIGITAL TOOLKIT</div>
                <h1>
                  Everything You Need.
                  <br />
                  <span>One Powerful Platform.</span>
                </h1>
                <p>
                  Discover powerful, simple and smart online tools
                  designed to make your everyday digital work faster
                  and easier.
                </p>
                <div className="hero-actions">
                  <a
                    href="#tools"
                    className="primary-button"
                    onClick={(event) => {
                      event.preventDefault()
                      goToSection('tools')
                    }}
                  >
                    Explore All Tools →
                  </a>

                  <a
                    href="#categories"
                    className="secondary-button"
                    onClick={(event) => {
                      event.preventDefault()
                      goToSection('categories')
                    }}
                  >
                    Browse Categories
                  </a>
                </div>

                <div className="hero-stats">
                  <div><strong>25+</strong><span>Useful Tools</span></div>
                  <div><strong>5</strong><span>Categories</span></div>
                  <div><strong>100%</strong><span>Easy Access</span></div>
                </div>
              </div>

              <div className="hero-visual">
                <div className="visual-glow"></div>
                <div className="visual-card">
                  <div className="visual-top">
                    <span>✦ ToolNova Workspace</span>
                    <span className="online-dot">● Online</span>
                  </div>
                  <div className="visual-main-icon">✧</div>
                  <h3>Make Digital Work Simple</h3>
                  <p>All your essential tools, together.</p>
                  <div className="visual-grid">
                    <span>🖼️ Image</span>
                    <span>📄 PDF</span>
                    <span>✍️ Text</span>
                    <span>💻 Code</span>
                  </div>
                </div>
                <div className="floating-icon icon-one">⚡</div>
                <div className="floating-icon icon-two">✦</div>
              </div>
            </section>

            <section className="categories-section" id="categories">
              <div className="section-heading">
                <span className="eyebrow">DISCOVER BY CATEGORY</span>
                <h2>Explore Our Categories</h2>
                <p>Everything organized to help you find the right tool.</p>
              </div>

              <div className="category-grid">
                {categories.map(category => (
                  <button
                    className={`category-card ${activeCategory === category.name ? 'selected' : ''}`}
                    key={category.name}
                    onClick={() => {
                      handleCategory(category.name)
                      document.getElementById('tools')?.scrollIntoView({
                        behavior: 'smooth'
                      })
                    }}
                  >
                    <span className="category-icon">{category.icon}</span>
                    <strong>{category.name}</strong>
                    <span>{category.count} Tools →</span>
                  </button>
                ))}
              </div>
            </section>

            <section className="tools-section" id="tools">
              <div className="section-heading">
                <span className="eyebrow">YOUR DIGITAL TOOLKIT</span>
                <h2>Find the Right Tool</h2>
                <p>Search and explore our collection of useful tools.</p>
              </div>

              <div className="tool-search">
                <span>⌕</span>
                <input
                  type="search"
                  placeholder="Search tools..."
                  value={search}
                  onChange={event => handleSearch(event.target.value)}
                />
              </div>

              <div className="filter-list">
                {['All Tools', ...categories.map(category => category.name)].map(category => (
                  <button
                    key={category}
                    className={activeCategory === category ? 'filter active' : 'filter'}
                    onClick={() => handleCategory(category)}
                  >
                    {category}
                  </button>
                ))}
              </div>

              <div className="tool-grid">
                {filteredTools.map(tool => (
                  <article className="tool-card" key={tool.name}>
                    <div className="tool-icon">{tool.icon}</div>
                    <span className="tool-category">{tool.category}</span>
                    <h3>{tool.name}</h3>
                    <p>{tool.desc}</p>
                    <button className="tool-link" onClick={() => openTool(tool)}>
                      Explore Tool →
                    </button>
                  </article>
                ))}
              </div>

              {filteredTools.length === 0 && (
                <div className="empty-state">
                  <h3>No tools found</h3>
                  <p>Try another search or category.</p>
                  <button onClick={clearFilters}>Clear Filters</button>
                </div>
              )}
            </section>

            <section className="about-section" id="about">
              <span className="eyebrow">WHY TOOLNOVA</span>
              <h2>A Smarter Way to Get Things Done.</h2>
              <p>
                ToolNova brings essential digital utilities together in
                one convenient place, with a focus on simplicity,
                accessibility and a better user experience.
              </p>

              <div className="about-features">
                <div>
                  <span>⚡</span>
                  <h3>Simple & Fast</h3>
                  <p>Easy-to-use tools for everyday tasks.</p>
                </div>
                <div>
                  <span>✦</span>
                  <h3>Useful Tools</h3>
                  <p>A growing collection of practical utilities.</p>
                </div>
                <div>
                  <span>📱</span>
                  <h3>Easy Access</h3>
                  <p>A responsive experience across devices.</p>
                </div>
              </div>
            </section>

            {/* Additional SEO Content */}
            <section className="seo-content-section" id="online-tools-guide">
              <div className="section-heading">
                <span className="eyebrow">EXPLORE TOOLNOVA</span>
                <h2>Free Online Tools for Everyday Digital Tasks</h2>
                <p>
                  Find practical online tools for working with images,
                  PDF documents, text, developer tasks and everyday calculations.
                </p>
              </div>

              <div className="seo-content">
                <article>
                  <h3>Online Image Tools</h3>
                  <p>
                    Prepare images for websites, documents and everyday projects
                    with ToolNova image utilities. Compress image files, resize
                    pictures, convert image formats, crop images and convert
                    images into Base64 text. These tools help simplify common
                    image editing tasks without requiring complex software.
                  </p>
                </article>

                <article>
                  <h3>PDF Tools for Documents</h3>
                  <p>
                    Manage common PDF tasks with online document utilities.
                    Merge multiple PDF files into one document, split PDF pages,
                    compress PDF files, convert PDF pages into images and create
                    PDF documents from images. ToolNova brings these document
                    tasks together in one convenient place.
                  </p>
                </article>

                <article>
                  <h3>Text Tools for Writing and Editing</h3>
                  <p>
                    Work with text using simple online utilities. Count words
                    and characters, convert uppercase and lowercase text,
                    repeat text, reverse text and generate Lorem Ipsum
                    placeholder content. These tools can help with writing,
                    editing and preparing digital content.
                  </p>
                </article>

                <article>
                  <h3>Developer Tools for Common Tasks</h3>
                  <p>
                    Use practical utilities for everyday development work.
                    Format JSON data, encode and decode Base64 text, encode
                    URLs and generate UUID identifiers. These tools are useful
                    when preparing, checking or converting common data formats.
                  </p>
                </article>

                <article>
                  <h3>Everyday Utility Tools</h3>
                  <p>
                    Complete common digital tasks with handy utility tools.
                    Generate QR codes, create random passwords, calculate age,
                    work out percentages and convert measurement units.
                    ToolNova makes these frequently used utilities easy to find.
                  </p>
                </article>

                <article>
                  <h3>A Simple and Convenient Online Workspace</h3>
                  <p>
                    ToolNova brings a collection of useful digital utilities
                    together in one website. Browse tools by category or use
                    the search feature to find a particular tool. The goal is
                    to provide a straightforward experience for everyday
                    digital tasks across supported devices.
                  </p>
                </article>
              </div>
            </section>
          </main>

          <footer className="footer">
            <button
              onClick={() => goToPage('home')}
              className="brand"
              style={{ border: 'none', background: 'none', cursor: 'pointer' }}
            >
              <span className="brand-icon">T</span>
              Tool<span>Nova</span>
            </button>

            <p>One platform. Many possibilities.</p>

            <div style={{
              display: 'flex',
              gap: '18px',
              flexWrap: 'wrap',
              justifyContent: 'center',
              margin: '12px 0'
            }}>
              <button
                onClick={() => goToPage('about')}
                style={{ cursor: 'pointer' }}
              >
                About
              </button>

              <button
                onClick={() => goToPage('contact')}
                style={{ cursor: 'pointer' }}
              >
                Contact
              </button>

              <button
                onClick={() => goToPage('privacy')}
                style={{ cursor: 'pointer' }}
              >
                Privacy Policy
              </button>

              <button
                onClick={() => goToPage('terms')}
                style={{ cursor: 'pointer' }}
              >
                Terms & Conditions
              </button>
            </div>

            <span>© {new Date().getFullYear()} ToolNova. All rights reserved.</span>
          </footer>
        </>
      )}
    </div>
  )
}

export default App
