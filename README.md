# Bazaar IQ — AIContentAutomation

**Tagline:** Market Ka Logic

## 1. Project Overview

An automated AI-powered content creation and publishing system
focused on the Indian stock market.

The system converts user-provided financial data into professional
Hinglish videos with realistic narration, animations, charts,
AI presenters and dynamic subtitles.

## 2. Project Objectives

- Produce 3–5 high-quality videos daily.
- Automate content creation and publishing.
- Maintain strict financial data accuracy.
- Minimize manual intervention.
- Start with free tools and APIs.
- Introduce paid services only after generating revenue
  and receiving owner approval.

## 3. Supported Input Formats

- Excel (.xlsx, .xls)
- CSV
- Plain text (.txt)
- Pasted text
- XML
- JSON
- Multiple input files

Audio, video, images and chart screenshots are not supported
as input formats.

Original input data must be preserved.

## 4. Content Requirements

- Market: Indian stock market
- Language: Hinglish
- Shorts: Maximum 90 seconds
- Long videos: Maximum 12 minutes
- Preferred long video duration: 10–12 minutes
- Automatically split longer content into meaningful parts.
- AI selects topics automatically.
- Owner can specify priority topics.
- Content must use only the supplied data.
- Creative presentation is allowed without altering facts
  or the core message.
- Incorrect or contradictory data must trigger an email
  requesting clarification.

## 5. Video Production

### Visual Style

Primary:
- Professional faceless videos
- Cinematic financial visuals

Secondary:
- Highly realistic AI presenters
- Animated characters
- Occasional guest presenters

### Audio

- Natural young Indian male narrator
- Male and female conversations in selected videos
- Realistic Hinglish pronunciation
- No background music

### Editing

- Dynamic content-specific editing
- Consistent channel branding
- Animated charts and graphics
- Dynamic Hinglish subtitles
- Highlight important numbers and keywords
- AI-generated titles and thumbnails
- No misleading clickbait

## 6. Prediction Workflow

Predictions must be handled separately from regular videos.

1. AI identifies a potential prediction from supplied data.
2. AI prepares supporting evidence and reasoning.
3. Send approval request through Gmail.
4. Owner approves, rejects or modifies the prediction.
5. Generate a separate prediction video after approval.
6. Unanswered approval requests expire after 24 hours.
7. Recheck validity before publishing.

Predictions must never be presented as guaranteed outcomes.

## 7. System Architecture

Data Input
    -> Data Extraction
    -> Data Validation
    -> Topic Selection
    -> AI Script Generation
    -> Fact Checking
    -> Scene Planning
    -> Voice Generation
    -> Visual Generation
    -> Video Editing
    -> Subtitle Generation
    -> Quality Control
    -> Approval
    -> Publishing
    -> Analytics
    -> Adaptive Learning

A central dashboard manages all modules.

## 8. Proposed Technology Stack

The following tools are candidates and require testing.

- Python
- VS Code
- Git and GitHub
- FreeLLMAPI
- Ollama
- Google Gemini API
- Groq API
- OpenRouter API
- NVIDIA API
- Indic Parler-TTS
- ComfyUI
- Plotly
- Manim
- FFmpeg
- MoviePy
- Whisper
- Pillow
- FastAPI
- React
- SQLite
- Docker
- Gmail API
- YouTube Data API v3
- YouTube Analytics API

Realistic AI presenter tools are still to be evaluated.

## 9. AI Provider Management

- Monitor API availability and usage limits.
- Automatically switch between available free providers.
- Validate AI-generated outputs.
- Do not automatically purchase credits.
- Introduce paid services only after owner approval.

## 10. Publishing Strategy

Phase 1: YouTube
Phase 2: Facebook
Phase 3: Instagram

- Manual approval initially.
- Automatic publishing after successful quality testing.
- Prediction videos always require approval.
- Time-sensitive videos receive publishing priority.
- Other videos use audience-based scheduling.

## 11. Adaptive Learning

Analyze available performance metrics:

- Views
- Likes
- Subscribers
- Watch time
- Audience retention
- Thumbnail performance
- Video duration
- Publishing times
- Best-performing topics
- Revenue and operating costs

Automatically improve presentation and content strategy
without changing original financial data or core messages.

## 12. Dashboard

The dashboard should support:

- Data uploads
- Video generation progress
- Video previews
- Scene editing and regeneration
- Content approvals
- Prediction approvals
- AI model and voice selection
- Publishing schedules
- API quota monitoring
- Error logs
- Revenue and expense tracking
- Historical records
- Emergency stop and resume
- Windows, Ubuntu and cloud execution controls

## 13. Gmail Integration

Send emails for:

- Prediction approval requests
- Data correction requests
- System errors
- Daily performance reports
- Revenue and expense reports

## 14. Execution Environment

Primary development: Windows

Supported execution:
- Windows
- Ubuntu
- Optional cloud deployment

Cloud execution depends on available computing resources
and budget.

## 15. Security

- Keep this repository private.
- Never commit API keys, passwords or OAuth secrets.
- Store credentials securely in Bitwarden.
- Use local environment variables for API keys.
- Exclude credential files from Git.
- Request minimum required OAuth permissions.
- Never publish private financial input data unintentionally.

## 16. Channel Branding

- Channel name: Bazaar IQ
- Tagline: Market Ka Logic
- YouTube handle: @BazaarIQIndia
- Colours: Midnight blue, emerald green and white
- Style: Professional, friendly and intelligent

## 17. Completed Initial Setup

- [x] Project requirements
- [x] Private GitHub repository
- [x] Bitwarden secure storage
- [x] Gemini API key
- [x] Groq API key
- [x] OpenRouter API key
- [x] NVIDIA API key
- [x] Google Cloud project
- [x] Gmail API enabled
- [x] YouTube Data API enabled
- [x] YouTube Analytics API enabled
- [x] OAuth client created
- [x] OAuth test users added
- [x] Initial OAuth scopes configured
- [x] Bazaar IQ Google account
- [x] YouTube channel created
- [x] Channel banner and logo
- [x] Channel description
- [x] Channel keywords
- [x] Phone verification
- [x] Intermediate YouTube features
- [x] Upload defaults
- [x] Community moderation

API credentials have not yet been tested.

## 18. Postponed Tasks

- [ ] Check advanced YouTube features verification status.
- [ ] Install required software on the main PC.
- [ ] Clone the private GitHub repository.
- [ ] Retrieve credentials from Bitwarden on the main PC.

## 19. Development Roadmap

- [ ] Phase 1: Project foundation
- [ ] Phase 2: Data input and validation engine
- [ ] Phase 3: AI content and script engine
- [ ] Phase 4: Voice generation
- [ ] Phase 5: Visual generation
- [ ] Phase 6: Automatic video production
- [ ] Phase 7: Dashboard development
- [ ] Phase 8: Gmail integration
- [ ] Phase 9: YouTube integration
- [ ] Phase 10: Analytics and adaptive learning
- [ ] Phase 11: Cross-platform testing
- [ ] Phase 12: Facebook and Instagram expansion

## 20. Remaining Decisions and Limitations

- Final target audience segmentation remains open.
- Free AI provider quotas and commercial usage terms
  must be tested and reviewed.
- Realistic AI presenter quality must be evaluated.
- Gmail and YouTube authorization must be tested.
- OAuth testing-mode token expiry must be addressed.
- Public API-based YouTube publishing may require an API audit.
- Financial content must comply with applicable regulations
  and YouTube policies.
- Monetization is not guaranteed.
- The cartoon automation project will be developed separately.

## Project Status

Version: 1.0
Date: 24 December 2026
Status: Initial configuration and planning

Target initial software and hosting budget: INR 0
