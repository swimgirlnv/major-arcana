import { InfoIcon } from "@chakra-ui/icons"
import { CloseButton, IconButton, useDisclosure } from "@chakra-ui/react"
import './FlipCardPrompt.css'

export default function FlipCardPrompt() {
  const { isOpen, onClose, onOpen } = useDisclosure({ defaultIsOpen: true })

  return isOpen ? (
    <div className="flip-prompt">
      <InfoIcon />
      <span>Swirl the deck, cut it and pick your cards. Then turn each one over to see its meaning, and press "Get your reading!"</span>
      <CloseButton aria-label="Hide the instructions" onClick={onClose} />
    </div>
  ) : (
    <IconButton aria-label="Show the instructions" variant="ghost" onClick={onOpen} icon={<InfoIcon />} />
  )
}
