document.addEventListener('DOMContentLoaded', function () {
    const guid = $('#ActivityGuid').val();
    if (guid) {
        actdetail.loadFullData(guid);
    }
});

const actdetail = {
    loadFullData: function (guid) {
        $.ajax({
            url: '/Management/GetFullData',
            type: 'GET',
            data: { guid: guid },
            success: function (res) {
                actdetail.renderActivityView(res);
            }
        });
    },

    getStatusClass: function (status) {
        const s = (status || '').toLowerCase();
        if (s.includes('completed')) return 'st-completed';
        if (s.includes('partially')) return 'st-partial';
        if (s.includes('delayed')) return 'st-delayed';
        if (s.includes('on track')) return 'st-ontrack';
        return '';
    },

    formatGeo: function (geoList) {
        if (!Array.isArray(geoList) || geoList.length === 0) return '-';

        return geoList.map(g => {
            const level = (g?.geoLevel || g?.GeoLevel || '').trim();
            const district = g?.districtName || g?.DistrictName || '';
            const block = g?.blockName || g?.BlockName || '';
            const city = g?.cityName || g?.CityName || '';

            if (level.toLowerCase() === 'state') {
                return `<div class="geo-line"><strong>State:</strong> Entire State</div>`;
            }
            if (level.toLowerCase() === 'district') {
                return `<div class="geo-line"><strong>District:</strong> ${district || '-'}</div>`;
            }
            if (level.toLowerCase() === 'block') {
                return `<div class="geo-line"><strong>Block:</strong> ${block || '-'} ${district ? `(${district})` : ''}</div>`;
            }
            if (level.toLowerCase() === 'city') {
                return `<div class="geo-line"><strong>City:</strong> ${city || '-'} ${district ? `(${district})` : ''}</div>`;
            }
            return level ? `<div class="geo-line"><strong>${level}</strong></div>` : '';
        }).filter(Boolean).join('') || '-';
    },

    renderActivityView: function (data) {
        const act = data?.activity || {};
        const departments = Array.isArray(data?.departments) ? data.departments : [];
        const goals = Array.isArray(data?.goals) ? data.goals : [];
        const pillars = Array.isArray(data?.pillars) ? data.pillars : [];
        const natureofsupport = Array.isArray(data?.natureofsupport) ? data.natureofsupport : [];
        const tasks = Array.isArray(act.directTasks || act.DirectTasks)
            ? (act.directTasks || act.DirectTasks)
            : [];

        const nodalItem = departments.find(d => d?.isNodal ?? d?.IsNodal);
        const nodalDept = nodalItem?.departmentName || nodalItem?.DepartmentName || 'None';

        const assocDepts = departments
            .filter(d => !(d?.isNodal ?? d?.IsNodal))
            .map(d => d?.departmentName || d?.DepartmentName)
            .filter(Boolean)
            .join(', ') || 'None';

        const uniqueGoals = [...new Set(
            goals.map(g => g?.goalName || g?.GoalName).filter(Boolean)
        )];

        const uniqueTargets = [...new Set(
            goals.map(g => g?.targetName || g?.TargetName).filter(Boolean)
        )];

        const uniquePillars = [...new Set(
            pillars.map(p => p?.pillarName || p?.PillarName).filter(Boolean)
        )];

        const uniqueSectors = [...new Set(
            pillars.map(p => p?.sectorName || p?.SectorName).filter(Boolean)
        )];

        const uniqueSupports = [...new Set(
            natureofsupport.map(n => n?.supportName || n?.SupportName).filter(Boolean)
        )];

        const supportDetails = [...new Set(
            natureofsupport.map(n => (n?.detailName || n?.DetailName || '').trim()).filter(Boolean)
        )];

        const taskRows = tasks.map((t, idx) => {
            const tracking = t?.tracking || t?.Tracking || {};
            const status = tracking.status || tracking.Status || '-';
            const achievement = tracking.achievement ?? tracking.Achievement ?? tracking.achievementImpact ?? tracking.AchievementImpact ?? '-';
            const remarks = tracking.remarks || tracking.Remarks || '-';
            const geoList = t?.geoLevelList || t?.GeoLevelList || [];
            // Associated Agencies bind karein
            const agencies = t?.associatedAgencies || t?.AssociatedAgencies || [];
            const agencyHtml = Array.isArray(agencies) && agencies.length > 0
                ? `<div class="badge-wrap justify-content-center">${agencies
                    .map(a => `<span class="act-badge act-badge-light">${a?.agencyName || a?.AgencyName || '-'}</span>`)
                    .join('')}</div>`
                : '-';

            return `
            <tr>
                <td class="center"><strong>${idx + 1}</strong></td>
                <td>${t?.taskDetailDescription || t?.TaskDetailDescription || t?.taskName || t?.TaskName || '-'}</td>
                <td class="duration-cell">${t?.taskStartDate || t?.TaskStartDate || '-'}<br>to<br>${t?.taskEndDate || t?.TaskEndDate || '-'}</td>
                <td class="center">${agencyHtml}</td>
                <td class="center">
                    <span class="task-status ${actdetail.getStatusClass(status)}">
                        ${status}
                    </span>
                </td>
                <td>${actdetail.formatGeo(geoList)}</td>
                <td>${achievement}</td>
                <td>${remarks}</td>
            </tr>
        `;
        }).join('');

        const html = `
        <div class="activity-header-bar">
            <div class="activity-header-title">
                Activity : ${act.activityName || act.ActivityName || ''}
            </div>
            <span class="status-pill-top">${act.activityStatus || act.ActivityStatus || 'Ongoing'}</span>
        </div>

        <table class="info-table">
            <tr>
                <td class="info-label">Description</td>
                <td class="info-value" colspan="3">${act.description || act.Description || '-'}</td>
            </tr>
            <tr>
                <td class="info-label">Nodal Department</td>
                <td class="info-value">${nodalDept}</td>
                <td class="info-label">Associated Depts</td>
                <td class="info-value">${assocDepts}</td>
            </tr>
            <tr>
                <td class="info-label">SDG Goals</td>
                <td class="info-value">
                    <div class="badge-wrap">
                        ${uniqueGoals.length > 0
                ? uniqueGoals.map(g => `<span class="act-badge act-badge-green">${g}</span>`).join('')
                : '<span class="act-badge act-badge-light">None</span>'}
                    </div>
                </td>
                <td class="info-label">SDG Targets</td>
                <td class="info-value">
                    <div class="badge-wrap">
                        ${uniqueTargets.length > 0
                ? uniqueTargets.map(t => `<span class="act-badge act-badge-green">${String(t).split(':')[0].trim()}</span>`).join('')
                : '<span class="act-badge act-badge-light">None</span>'}
                    </div>
                </td>
            </tr>
            <tr>
                <td class="info-label">Viksit Rajasthan Themes</td>
                <td class="info-value">
                    <div class="badge-wrap">
                        ${uniquePillars.length > 0
                ? uniquePillars.map(p => `<span class="act-badge act-badge-blue">${p}</span>`).join('')
                : '<span class="act-badge act-badge-light">None</span>'}
                    </div>
                </td>
                <td class="info-label">Viksit Rajasthan SubThemes</td>
                <td class="info-value">
                    <div class="badge-wrap">
                        ${uniqueSectors.length > 0
                ? uniqueSectors.map(s => `<span class="act-badge act-badge-grey">${s}</span>`).join('')
                : '<span class="act-badge act-badge-light">None</span>'}
                    </div>
                </td>
            </tr>
            <tr>
                <td class="info-label">Nature of Support</td>
                <td class="info-value">
                    <div class="badge-wrap">
                        ${uniqueSupports.length > 0
                ? uniqueSupports.map(s => `<span class="act-badge act-badge-teal">${s}</span>`).join('')
                : '<span class="act-badge act-badge-light">None</span>'}
                    </div>
                </td>
                <td class="info-label">Support Details</td>
                <td class="info-value">
                    <div class="badge-wrap">
                        ${supportDetails.length > 0
                ? supportDetails.map(d => `<span class="act-badge act-badge-light">${d}</span>`).join('')
                : '<span class="act-badge act-badge-light">None</span>'}
                    </div>
                </td>
            </tr>
            <tr>
                <td class="info-label">Activity Period</td>
                <td class="info-value" colspan="3">${act.activityStartDate || act.ActivityStartDate || '-'} <strong>to</strong> ${act.activityEndDate || act.ActivityEndDate || '-'}</td>
            </tr>
        </table>

        <div class="table-responsive">
            <table class="task-table">
                <thead>
                    <tr>
                        <th class="center col-sno">S.No</th>
                        <th class="col-task">Details of Task</th>
                        <th class="center col-duration">Duration</th>
                        <th class="center col-agency">Associated<br>Agency</th>
                        <th class="center col-status">Status</th>
                        <th class="col-geo">Geo Level Coverage</th>
                        <th class="col-impact">Achievement/ Impact</th>
                        <th class="col-remarks">Remarks</th>
                    </tr>
                </thead>
                <tbody>
                    ${taskRows || '<tr><td colspan="8" class="center">No tasks found.</td></tr>'}
                </tbody>
            </table>
        </div>
    `;

        $('#activityContainer').html(html);
    }
};