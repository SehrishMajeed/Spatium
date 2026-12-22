<p align="center">
  <img src="docs/assets/spatium-banner.svg" alt="Spatium" width="100%" />
</p>

<div align="center">

# Spatium

### From ideas to floor plans.

AI-powered residential floor plan generation, spatial validation and interactive visualization.

![Next.js](https://img.shields.io/badge/Next.js-000000?style=flat-square&logo=nextdotjs)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=flat-square&logo=mongodb&logoColor=white)
![n8n](https://img.shields.io/badge/n8n-EA4B71?style=flat-square&logo=n8n&logoColor=white)
![Vercel](https://img.shields.io/badge/Vercel-000000?style=flat-square&logo=vercel)
![AI](https://img.shields.io/badge/AI-Constrained_Generation-315B91?style=flat-square)

[Live Demo](https://spatium-tan.vercel.app) ·
[Studio](https://spatium-tan.vercel.app/studio) ·
[Research](https://spatium-tan.vercel.app/research)

</div>

---

## Overview

Spatium transforms natural language descriptions into structured residential floor plans.

A convincing AI-generated drawing can still contain broken walls, inaccessible rooms or incorrect room counts. Spatium combines language model inference with independent spatial validation to identify these problems before visualization.

## How It Works

<p align="center">
  <img src="docs/assets/spatium-flow.svg" alt="Spatium generation and validation workflow" width="100%" />
</p>



## Product Capabilities

| Feature | Description |
| --- | --- |
| AI Design Studio | Generate layouts from natural language briefs |
| Comparative Generation | Compare unrestricted and grammar-constrained AI |
| Spatial Validation | Check walls, entrances, doors and room connectivity |
| Interactive Visualization | Explore checked layouts in 2D and isometric 3D |
| Design Workspace | Manage projects, saved plans, briefs and notes |
| Authentication | Validated registration, login and protected records |
| Industry Insights | Architecture news with pagination and infinite scrolling |
| Research | Explore the experimental methodology and validation criteria |

## Research

**Can language models generate structurally consistent and spatially connected floor plans?**

Spatium investigates two approaches using paired inference settings.

```mermaid
flowchart TD
    A["Same design brief"] --> B["Unconstrained generation"]
    A --> C["Grammar-constrained generation"]
    B --> D["Independent validation"]
    C --> D
    D --> E["Syntax"]
    D --> F["Spatial connectivity"]
    D --> G["Room requirements"]

    style A fill:#20354f,color:#ffffff
    style B fill:#754b38,color:#ffffff
    style C fill:#315b91,color:#ffffff
    style D fill:#285c50,color:#ffffff
    style E fill:#20354f,color:#ffffff
    style F fill:#20354f,color:#ffffff
    style G fill:#20354f,color:#ffffff
```

| Evaluation | Method |
| --- | --- |
| Syntax | Canonical 15 x 9 grid and permitted symbols |
| Spatial validity | Reciprocal walls and enclosed rooms |
| Accessibility | Boundary entrance and reachable rooms |
| Requirements | Requested versus detected room counts |

Grammar constraints restrict output structure but do not guarantee spatial validity. Independent verification remains essential.

Invalid outputs are preserved for inspection rather than silently corrected.

### Academic Foundation

Inspired by Kaede Shiohara and Toshihiko Yamasaki, *Unified Vector Floorplan Generation via Markup Representation* (IEEE/CVF CVPR 2026).

Spatium is an independent educational adaptation, not a reproduction of the original trained model or grammar.

## System Architecture

```mermaid
flowchart TD
    U["User"] --> F["Next.js application"]
    F --> A["REST API layer"]

    A --> S["Authentication"]
    A --> M["MongoDB Atlas"]
    A --> N["NewsAPI"]

    A --> W["n8n workflow"]
    A --> L["llama.cpp inference"]
    W --> L

    L --> V["Independent spatial validator"]
    V --> R["2D / 3D visualization"]
    V --> M

    style F fill:#20354f,color:#ffffff
    style A fill:#315b91,color:#ffffff
    style W fill:#943e59,color:#ffffff
    style L fill:#315b91,color:#ffffff
    style V fill:#285c50,color:#ffffff
    style M fill:#285c50,color:#ffffff
    style R fill:#20354f,color:#ffffff
```

## Technology Stack

| Layer | Technology |
| --- | --- |
| Application | Next.js 16.4.6, React 19.3.0, TypeScript |
| Interface | Tailwind CSS, custom CSS |
| Visualization | SVG architectural plans and isometric 3D |
| AI Model | Qwen2.5-1.5B-Instruct GGUF |
| Inference | llama.cpp |
| Constrained Decoding | GBNF |
| Automation | n8n |
| Database | MongoDB Atlas |
| Authentication | JWT, session cookies and password hashing |
| Testing | Vitest, TypeScript, ESLint |
| Deployment | Vercel |
| Package Manager | pnpm |

## Engineering Highlights

- Independent deterministic validation of AI-generated layouts.
- Grammar-constrained and unrestricted inference comparison.
- Direct inference and authenticated n8n workflow transport.
- Protected, user-owned database records.
- Persistent generation evidence and validation findings.
- Responsive interface with interactive architectural visualization.
- Separation of hosted application and local inference infrastructure.

## Project Structure

```text
app/            Application pages and REST APIs
components/     Interface and visualization components
lib/spatial/    Parsing and spatial validation
lib/ai/         AI inference and workflow transport
lib/auth/       Authentication and session management
lib/database/   Database and generation persistence
grammars/       GBNF decoding grammars
automation/     Workflow configuration
scripts/        Local development utilities
tests/          Automated regression tests
docs/           Architecture and research documentation
```

## Getting Started

### Installation

```powershell
git clone https://github.com/SehrishMajeed/Spatium.git
cd Spatium
npx pnpm install
```

### Environment Configuration

Copy `.env.example` to `.env.local` and configure the services you intend to use.

| Variable | Purpose |
| --- | --- |
| MONGODB_URI | MongoDB connection |
| MONGODB_DB | Application database |
| SESSION_SECRET | Session authentication |
| NEWS_API_KEY | Architecture news integration |
| LLAMA_CPP_URL | Local inference endpoint |
| SPATIUM_N8N_ENABLED | Enable workflow transport |
| SPATIUM_N8N_BASE_URL | n8n endpoint |
| SPATIUM_N8N_KEY | Protected workflow authentication |

Keep credentials and environment files outside version control.

### Run the Application

```powershell
npx pnpm dev
```

Open `http://localhost:3000`.

Built-in floor plan samples can be explored without a running inference server.

### Local AI and Automation

Start the following services in separate PowerShell terminals:

```powershell
powershell -File scripts/start-model.ps1
powershell -File scripts/start-n8n.ps1
```

Configure the workflow credentials and environment variables before enabling n8n transport.

## Verification

```powershell
npx pnpm exec tsc --noEmit
npx pnpm test
npx pnpm lint
npx pnpm build
```

The test suite covers application logic, spatial validation and regression cases. Live inference and workflow tests require their corresponding services.

## Deployment Status

| Service | Status |
| --- | --- |
| Web Application | Deployed on Vercel |
| Cloud Database | MongoDB Atlas |
| Local AI Inference | Demonstrated |
| Local n8n Automation | Demonstrated |
| Remote AI Inference | Pending hosted infrastructure |
| Research Benchmark | Pending comprehensive evaluation |

News availability depends on API configuration and provider plan restrictions.

## Scope

Spatium is a conceptual single-storey residential planning prototype. It is not professional CAD software, structural engineering software or building-code certification.

Future work includes larger-scale experimental evaluation, improved spatial reasoning and secure hosted inference.

---

<div align="center">

### Spatium

*Exploring artificial intelligence through spatial design.*

Developed as a semester project · Fall 2026

Department of Computer Science  
University of Gujrat

</div>

## Procedural Layout Engine

The public deployment supports input-driven residential
floor plan generation for supported briefs containing
one to eight rooms.

- Multi-row spatial partitioning
- Independent syntax and connectivity validation
- Room-count verification
- Interactive 2D and 3D visualization
- No external AI service required for procedural generation

The local research environment additionally supports
Qwen, llama.cpp, n8n and grammar-constrained generation.

Layouts are conceptual designs, not construction-ready
architectural drawings.
