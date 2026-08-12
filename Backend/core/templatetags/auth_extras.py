from django import template

register = template.Library() 

@register.filter(name='has_group') 
def has_group(user, group_name):
    """Template syntax to check if user has corresponding internal group permission."""
    return user.groups.filter(name=group_name).exists()
