export const formatDate = (dateString: string): string => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
    });
};

export const formatDateTime = (dateString: string): string => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });
};

export const getStatusColor = (status: string): string => {
    switch (status) {
        case 'Pending': return '#f59e0b';
        case 'InProgress': return '#3b82f6';
        case 'Completed': return '#10b981';
        default: return '#6b7280';
    }
};

export const getStatusLabel = (status: string): string => {
    switch (status) {
        case 'InProgress': return 'In Progress';
        default: return status;
    }
};

export const getPriorityColor = (priority: string): string => {
    switch (priority) {
        case 'High': return '#ef4444';
        case 'Medium': return '#f59e0b';
        case 'Low': return '#10b981';
        default: return '#6b7280';
    }
};

export const getDaysRemaining = (endDate: string): string => {
    const end = new Date(endDate);
    const today = new Date();
    const diffTime = end.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < 0) return 'Overdue';
    if (diffDays === 0) return 'Today';
    return `${diffDays} days left`;
};

export const isOverdue = (endDate: string): boolean => {
    const end = new Date(endDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return end < today;
  };