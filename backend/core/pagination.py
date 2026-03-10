"""
Custom pagination classes for PharmaManager.

Provides enriched pagination metadata including total_pages,
current_page, has_next, and has_previous.
"""

import math

from rest_framework.pagination import PageNumberPagination
from rest_framework.response import Response


class PharmaPagination(PageNumberPagination):
    """
    Custom pagination class with enhanced metadata.

    Response envelope:
    {
        "count": <total items>,
        "total_pages": <total pages>,
        "current_page": <current page number>,
        "next": <url or null>,
        "previous": <url or null>,
        "results": [...]
    }
    """

    page_size = 10
    page_size_query_param = 'page_size'
    max_page_size = 100

    def get_paginated_response(self, data):
        return Response({
            'count': self.page.paginator.count,
            'total_pages': math.ceil(
                self.page.paginator.count / self.page_size
            ),
            'current_page': self.page.number,
            'next': self.get_next_link(),
            'previous': self.get_previous_link(),
            'results': data,
        })

    def get_paginated_response_schema(self, schema):
        return {
            'type': 'object',
            'required': ['count', 'total_pages', 'current_page', 'results'],
            'properties': {
                'count': {'type': 'integer', 'example': 42},
                'total_pages': {'type': 'integer', 'example': 5},
                'current_page': {'type': 'integer', 'example': 1},
                'next': {'type': 'string', 'nullable': True, 'format': 'uri'},
                'previous': {'type': 'string', 'nullable': True, 'format': 'uri'},
                'results': schema,
            },
        }
