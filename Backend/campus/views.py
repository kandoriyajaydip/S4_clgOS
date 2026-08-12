from django.shortcuts import render, get_object_or_404, redirect
from django.contrib.auth.decorators import login_required
from .models import (
    InstitutionProfile, Department, FacultyProfile, CampusFacility,
    Club, ClubPosition, ClubJoinRequest, JoinVote
)
from django.contrib import messages

# @login_required
def about_college(request):
    profile = InstitutionProfile.objects.first()
    return render(request, 'campus/about.jsx', {'profile': profile})

@login_required
def departments(request):
    dept_list = Department.objects.all()
    return render(request, 'campus/departments.jsx', {'departments': dept_list})

@login_required
def faculty_directory(request):
    faculty = FacultyProfile.objects.select_related('department').all()
    
    # Optional GET param for filtering by department
    dept = request.GET.get('dept')
    if dept:
        faculty = faculty.filter(department__name=dept)
        
    return render(request, 'campus/faculty.jsx', {'faculty': faculty})

@login_required
def campus_facilities(request):
    facilities = CampusFacility.objects.all()
    return render(request, 'campus/facilities.jsx', {'facilities': facilities})

@login_required
def clubs_hub(request):
    clubs = Club.objects.all()
    
    # Calculate user's active memberships
    user_positions = ClubPosition.objects.filter(student=request.user)
    my_clubs = [pos.club for pos in user_positions]
    
    # Calculate pending requests
    pending_reqs = ClubJoinRequest.objects.filter(student=request.user, status='PENDING')
    pending_clubs = [r.club for r in pending_reqs]
    
    context = {
        'clubs': clubs,
        'my_clubs': my_clubs,
        'pending_clubs': pending_clubs,
    }
    return render(request, 'campus/clubs.jsx', context)

@login_required
def club_details(request, club_id):
    club = get_object_or_404(Club, id=club_id)
    
    # Fetch roles
    all_members = club.memberships.all()
    is_member = all_members.filter(student=request.user).exists()
    
    # Extract leader tools if authorized
    my_role = all_members.filter(student=request.user).first()
    is_leader = my_role.is_authorised_leader if my_role else False
    
    pending_requests = None
    if is_leader:
        pending_requests = ClubJoinRequest.objects.filter(club=club, status='PENDING')

    if request.method == 'POST' and not is_member:
        # Submit a join request
        ClubJoinRequest.objects.get_or_create(
            student=request.user,
            club=club,
            defaults={'message': request.POST.get('message', '')}
        )
        messages.success(request, 'Membership request submitted successfully to the club leaders!')
        return redirect('clubs_hub')

    context = {
        'club': club,
        'members': all_members,
        'is_member': is_member,
        'is_leader': is_leader,
        'my_role': my_role,
        'pending_requests': pending_requests,
    }
    return render(request, 'campus/club_details.jsx', context)


@login_required
def cast_club_vote(request, request_id):
    if request.method == 'POST':
        join_request = get_object_or_404(ClubJoinRequest, id=request_id)
        club = join_request.club
        
        # Verify the user is an authorized leader of this club
        voter_position = ClubPosition.objects.filter(student=request.user, club=club, is_authorised_leader=True).first()
        
        if not voter_position:
            messages.error(request, "Unauthorized. You are not a club leader.")
            return redirect('club_details', club_id=club.id)
            
        vote_value = request.POST.get('vote') == 'accept'
        
        # Lock in the vote using update_or_create to allow vote changing before resolution
        JoinVote.objects.update_or_create(
            request=join_request,
            leader=voter_position,
            defaults={'vote': vote_value}
        )
        
        # Calculate quorum dynamically
        total_leaders = ClubPosition.objects.filter(club=club, is_authorised_leader=True).count()
        total_votes = JoinVote.objects.filter(request=join_request).count()
        
        if total_votes >= total_leaders:
            # Quorum reached, resolve it
            accept_votes = JoinVote.objects.filter(request=join_request, vote=True).count()
            reject_votes = total_votes - accept_votes
            
            if accept_votes > reject_votes:
                join_request.status = 'APPROVED'
                ClubPosition.objects.create(student=join_request.student, club=club, role='MEMBER')
            elif reject_votes > accept_votes:
                join_request.status = 'REJECTED'
            else:
                # TIE BREAKER: Find the President's vote
                president_pos = ClubPosition.objects.filter(club=club, role='PRESIDENT').first()
                if president_pos:
                    tie_breaker_vote = JoinVote.objects.filter(request=join_request, leader=president_pos).first()
                    if tie_breaker_vote and tie_breaker_vote.vote:
                        join_request.status = 'APPROVED'
                        ClubPosition.objects.create(student=join_request.student, club=club, role='MEMBER')
                    else:
                        join_request.status = 'REJECTED'
                else: 
                    # No president, default to rejected on a tie
                    join_request.status = 'REJECTED'
                    
            from django.utils import timezone
            join_request.resolved_on = timezone.now()
            join_request.save()
            messages.success(request, f"Voting quorum reached. Application {join_request.status}.")
        else:
            messages.success(request, f"Vote cast successfully! Waiting for {total_leaders - total_votes} more leaders to vote before finalizing.")
            
        return redirect('club_details', club_id=club.id)
    return redirect('clubs_hub')
