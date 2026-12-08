from Models.rag import RagChatRequest, RagChatResponse, RagHealthResponse


class IRagService:
    def answer(self, request: RagChatRequest) -> RagChatResponse:
        raise NotImplementedError

    def health(self) -> RagHealthResponse:
        raise NotImplementedError
