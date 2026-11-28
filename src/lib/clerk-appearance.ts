import { shadcn } from '@clerk/ui/themes'

export const clerkAppearance = {
  theme: shadcn,
  variables: {
    colorBackground: '#f4e3d8',
    colorInput: '#efe0d6',
    colorInputForeground: '#3d3340',
    colorForeground: '#3d3340',
    colorMuted: '#e0c8d4',
    colorMutedForeground: '#6f5f6c',
    colorPrimary: '#d99298',
    colorPrimaryForeground: '#3d3340',
    colorNeutral: '#3d3340',
    colorModalBackdrop: 'rgb(61 51 64 / 0.45)',
    borderRadius: '0px',
  },
  elements: {
    input: { backgroundColor: '#efe0d6', color: '#3d3340' },
    cardBox: { backgroundColor: '#f4e3d8', color: '#3d3340', boxShadow: '0 12px 32px rgb(61 51 64 / 0.18)' },
    popoverBox: { backgroundColor: '#f4e3d8', color: '#3d3340', boxShadow: '0 12px 32px rgb(61 51 64 / 0.18)' },
    userButtonPopoverCard: { backgroundColor: '#f4e3d8', color: '#3d3340' },
    userButtonPopoverActionButton: { color: '#3d3340' },
    userButtonPopoverActionButtonText: { color: '#3d3340' },
    userButtonPopoverFooter: { backgroundColor: '#e0c8d4' },
    modalContent: { backgroundColor: '#f4e3d8' },
    navbar: { backgroundColor: '#e8d0c4' },
    pageScrollBox: { backgroundColor: '#f4e3d8' },
  },
}
