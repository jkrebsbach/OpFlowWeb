/**
 * /procedure-profile.html page.
 */
define([
    'jquery',
    'handlebars',
    'downloadjs',
    'lodash',
    'select2',
    'opflow/model/procedure-profile',
    'opflow/model/item',
    'opflow/model/flows',
    'text!opflow/view/procedure-profile/procedure-profile-list.html',
    'text!opflow/view/procedure-profile/profile-summary.html',
    'text!opflow/view/procedure-profile/profile-summary-overview.html',
    'text!opflow/view/procedure-profile/procedure-template.html',
    'text!opflow/view/procedure-profile/required-template.html',
    'text!opflow/view/procedure-profile/profile-tray.html',
    'text!opflow/view/procedure-profile/profile-flow.html',
    'text!opflow/view/procedure-profile/card-comparison.html',
    'text!opflow/view/procedure-profile/card-comparison-list.html',
    'text!opflow/view/procedure-profile/venn-diagram.html',
    'text!opflow/view/procedure-profile/venn-diagram-detail.html',
    'text!opflow/view/procedure-profile/profile-dashboard.html',
    'text!opflow/view/procedure-profile/alignment-summary.html',
    'text!opflow/view/procedure-profile/alignment-parameters.html',
    'text!opflow/view/procedure-profile/dashboard-comparison.html',
    'text!opflow/view/procedure-profile/dashboard-comparison-result.html',
    'text!opflow/view/procedure-profile/case-preferences.html',
    'text!opflow/view/procedure-profile/case-preferences-filter.html',
    'text!opflow/view/procedure-profile/case-preferences-report.html',
    'text!opflow/view/analytics/report-output-template.html',
    'text!opflow/view/analytics/horizontal-output-template.html'
], function ($, hbr, downloadjs, lodash, select2, procedureProfile, item, flows,
        procedureListTemplate, profileSummaryTemplate, summaryOverviewTemplate, procedureTemplate, requiredTemplate,
        trayTemplate, flowTemplate, cardComparison, cardComparisonList, vennDiagram, vennDiagramDetail,
        dashboardTemplate, alignmentSummary, alignmentParameters, dashboardComparison, dashboardComparisonResult,
        casePreferences, casePreferencesFilter, casePreferencesReport,
        reportTemplate, horizontalReportTemplate) {

        var compiledProcedureProfileList = hbr.compile(procedureListTemplate);
        var compiledSummary = hbr.compile(profileSummaryTemplate);
        var compiledSummaryOverview = hbr.compile(summaryOverviewTemplate);
        var compiledProcedure = hbr.compile(procedureTemplate);
        var compiledRequired = hbr.compile(requiredTemplate);
        var compiledTray = hbr.compile(trayTemplate);
        var compiledFlow = hbr.compile(flowTemplate);
        var compiledCardComparison = hbr.compile(cardComparison);
        var compiledCardComparisonList = hbr.compile(cardComparisonList);
        var compiledVennDiagram = hbr.compile(vennDiagram);
        var compiledVennDiagramDetail = hbr.compile(vennDiagramDetail);
        var compiledDashboard = hbr.compile(dashboardTemplate);
        var compiledAlignmentSummary = hbr.compile(alignmentSummary);
        var compiledAlignmentParameters = hbr.compile(alignmentParameters);
        var compiledDashboardComparison = hbr.compile(dashboardComparison);
        var compiledDashboardComparisonResult = hbr.compile(dashboardComparisonResult);
        var compiledCasePreferences = hbr.compile(casePreferences);
        var compiledCasePreferencesFilter = hbr.compile(casePreferencesFilter);
        var compiledCasePreferencesReport = hbr.compile(casePreferencesReport);
        var compiledReportTemplate = hbr.compile(reportTemplate);
        var compiledHorizontalReportTemplate = hbr.compile(horizontalReportTemplate);

        var _procedureProfile;
        var _profileCategories;
        var _profiles;
        var _providers;
        var _procedures;
        var _specialties;
        var _locations;
        var _proposed;
        var _cardCategories;
        var _surgeons;
        var _locationFilter;

        var comparisonSortField = null;
        var comparisonSortDir = null;

        var requiredSortField = null;
        var requiredSortDir = null;

        var traySortField = null;
        var traySortDir = null;

        var procedureProfileId = window.getParameterByName('procedureProfileId');

        var init = function () {
            $('#procedure-profile-list').on('click', '.procedure-create-btn', createProcedureProfile);
            $('#procedure-profile-list').on('click', '.procedure-edit-btn', loadProcedureProfile);
            $('#procedure-profile-list').on('click', '.show-edit-item', showProfileListEdit);
            $('#procedure-profile-list').on('click', '.delete-procedure-profile', deleteProcedureProfile);
            $('#procedure-profile-list').on('click', '.item-save', saveProfileListEdit);
            $('#procedure-profile-list').on('change', '.profile-filter', filterProfileList);

            $('#summary-pnl').on('click', '#summary-save-profile-btn', saveProcedureProfile);
            $('#summary-pnl').on('click', '#refresh-profile-btn', refreshPage);
            $('#summary-pnl').on('click', '.add-specialty', addProcedureSpecialty);
            $('#summary-pnl').on('click', '.remove-specialty', removeProcedureSpecialty);
            $('#summary-pnl').on('click', '.add-card-category', addCardCategory);
            $('#summary-pnl').on('click', '.remove-card-category', removeCardCategory);
            $('#root-procedure').on('click', '#add-procedure-btn', showAddProcedureModal);

            $('#dashboard-pnl').on('click', '#save-profile-btn', saveProfileDashboard);
            $('#dashboard-pnl').on('click', '#tray-request-btn', showTrayRequestModal);
            $('#dashboard-pnl').on('click', '.add-card', addCard);
            $('#dashboard-pnl').on('click', '.add-tray', addTray);
            $('#dashboard-pnl').on('click', '.remove-card', removeCard);
            $('#dashboard-pnl').on('click', '.remove-tray', removeTray);
            $('#dashboard-pnl').on('change', '.tray-type', refreshTrayList);
            $('#tray-request-modal').on('click', '.email-add', addTrayRequestEmail);
            $('#tray-request-modal').on('click', '.email-delete', removeTrayRequestEmail);
            $('#tray-request-modal').on('click', '#send-tray-request-btn', sendTrayRequestEmail);

            $('#dashboard-comparison-pnl').on('change', '#comparison-specialty', populateSurgeonDropDown);
            $('#dashboard-comparison-pnl').on('click', '#dashboard-comparison-btn', runDashboardComparison);
            $('#dashboard-comparison-pnl').on('click', '.sort-arrow', sortComparison);

            $('#item-type-select').on('change', loadAddItemModal);

            $('#add-procedure-modal').on('click', '#save-procedure-btn', saveAddProcedure);
            $('#add-item-modal').on('click', '#save-item-btn', saveAddItem);
            $('#add-card-modal').on('click', '#save-card-btn', saveAddCard);
            $('#add-comparable-item-modal').on('click', '.save-comparable-btn', saveAddComparableItem);
            $('#add-comparable-item-modal').on('click', '.create-new-comparable-btn', showCreateComparable);
            $('#add-comparable-instrument-modal').on('change', '.add-comparable-tray', setComparableTrayFilter);
            $('#add-comparable-instrument-modal').on('click', '.save-comparable-btn', saveAddComparableInstrument);
            $('#add-comparable-instrument-modal').on('click', '.create-new-comparable-btn', showCreateComparable);
            $('#add-tray-modal').on('click', '#save-tray-btn', importTray);
            $('#add-tray-group-modal').on('click', '#save-tray-group-btn', importTrayGroup);
            $('#import-tray-modal').on('click', '#import-tray-btn', importTrayCsv);

            $('#root-procedure').on('click', '.delete-procedure', deleteProcedure);

            $('#root-required').on('click', '.delete-item', deleteItem);
            $('#root-required').on('click', '#save-required-item-btn', saveEditItem);
            $('#root-required').on('click', '#export-required-item-btn', exportItemCsv);
            $('#root-required').on('click', '#add-item-btn', showAddItemModal);
            $('#root-required').on('click', '#add-card-btn', showAddCardModal);
            $('#root-required').on('click', '.delete-comparable', deleteComparableItem);
            $('#root-required').on('click', '.comparable-item-add', showAddComparableModal);
            $('#root-required').on('click', '.sort-arrow', sortRequired);

            $('#root-tray').on('click', '.add-tray-btn', showImportTrayModal);
            $('#root-tray').on('click', '.add-tray-group-btn', showImportTrayGroupModal);
            $('#root-tray').on('click', '.import-tray-btn', showImportFileModal);
            $('#root-tray').on('click', '.import-sample-btn', downloadImportSample);
            $('#root-tray').on('click', '.delete-item', deleteTrayItem);
            $('#root-tray').on('click', '#save-tray-item-btn', saveEditTrayItem);
            $('#root-tray').on('click', '#export-tray-item-btn', exportTrayCsv);
            $('#root-tray').on('click', '#export-unmapped-tray-item-btn', exportUnmappedTrayCsv);
            $('#export-procedure-profile-modal').on('click', '#export-profile-btn', downloadProfileCsv);
            $('#root-tray').on('click', '.delete-comparable', deleteComparableInstrument);
            $('#root-tray').on('click', '.comparable-item-add', showAddComparableModal);
            $('#root-tray').on('click', '.sort-arrow', sortTray);

            $('#root-step').on('click', '#add-flow-step-btn', showAddStepModal);
            $('#root-step').on('click', '#save-flow-step-btn', saveFlowStepChanges);
            $('#root-step').on('click', '.delete-step-btn', deleteFlowStep);
            $('#add-flow-step-modal').on('click', '#add-step-btn', saveAddFlowStep);

            $('#root-compare').on('click', '#compare-card-btn', compareCard);
            $('#root-compare').on('click', '#associate-card-btn', associateCard);
            $('#root-compare').on('click', '.add-compare-card', addCompareCard);
            $('#root-compare').on('click', '.add-compare-tray', addCompareTray);
            $('#root-compare').on('click', '#add-compare-card-category', addCompareCardCategory);
            $('#root-compare').on('click', '.remove-compare-card', removeCompareOption);
            $('#root-compare').on('click', '.remove-compare-tray', removeCompareOption);
            $('#root-compare').on('click', '.remove-compare-card-category', removeCompareOption);

            $('#root-venn').on('click', '.add-venn-card', addVennCard);
            $('#root-venn').on('click', '.remove-venn-card', removeVennCard);
            $('#root-venn').on('click', '.add-venn-tray', addVennTray);
            $('#root-venn').on('click', '.remove-venn-tray', removeVennTray);
            $('#root-venn').on('click', '#compare-venn-btn', compareVenn);

            $('#tab-preferences').on('change', '#case-preferences-specialty', casePreferenceSpecialtyFilter);
            $('#tab-preferences').on('click', '#filter-opp-btn', filterCasePreferencesOpp);
            $('#tab-preferences').on('click', '.case-preferences-report-btn', executeCasePreferencesOpp);
            $('#tab-preferences').on('click', '#case-preferences-email-btn', promptCasePreferencesEmail);
            $('#case-preferences-email-modal').on('click', '#send-email-btn', sendCasePreferencesEmail);

            $('#root-chart').on('click', '.chart-refresh-btn', runProcedureProfileChartReport);
            $('#tray-alignment-parameter-pnl').on('click', '.alignment-refresh-btn', runProfileTrayAlignmentReport);
            $('#supply-alignment-parameter-pnl').on('click', '.alignment-refresh-btn', runProfileSupplyAlignmentReport);

            if (procedureProfileId != null)
                $('#dashboard-link-btn').show();

            loadProfiles();
        };

        var loadProfiles = function () {
            procedureProfile.getProcedureProfiles(function (data) {
                _profiles = data.Profiles;
                _profileCategories = data.ProcedureProfileCategories;
                _providers = data.Providers;
                _specialties = data.Specialties;
                _locations = data.Locations;
                _surgeons = data.Surgeons;
                _procedures = data.Procedures;
                _cardCategories = data.CardCategories;

                data.LocalSurgeons = _.filter(data.Surgeons, { LocationID: OpFlow.AuthorizedUser.LocationID });

                $('#procedure-profile-list').html(compiledProcedureProfileList(data));
                $('#case-preferences-pnl').html(compiledCasePreferences(data));
                $('#summary-overview-pnl').html(compiledSummaryOverview(data));

                $('#case-preferences-pnl .select2').select2({ width: '400px' });
                $('#summary-overview-pnl .select2').select2({ width: '400px' });

                $.each($('#procedure-profile-list select.initializable'),
                    function (index, select) {
                        var $select = $(select);
                        $select.val($select.data('original-value').toString().split(','));
                    });
            });

        };

        var refreshPage = function () {
            $('#please-wait-modal').modal('show');

            // track persistent fields
            _locationFilter = $('#location-filter-select').val();
            procedureProfile.getProcedureProfile(procedureProfileId, _locationFilter, function (data) {
                _proposed = data.Proposed;
                
                data.Specialties = _specialties;
                data.Locations = _locations;
                data.Surgeons = _surgeons;
                data.CardCategories = _cardCategories;
                data.Procedures = _procedures;

                $('#summary-pnl').html(compiledSummary(data));

                _procedureProfile = data.ProcedureProfile;

                $('#dashboard-pnl').html(compiledDashboard(data));
                $('#procedure-pnl').html(compiledProcedure(data.ProcedureProfile));
                $('#compare-pnl').html(compiledCardComparison(data));
                $('#step-pnl').html(compiledFlow(data));
                $('#venn-pnl').html(compiledVennDiagram(data));
                $('#dashboard-comparison-pnl').html(compiledDashboardComparison(data));

                $('#tray-instruments-pnl').html(compiledTray(data));
                $('#required-pnl').html(compiledRequired(data));

                $('#please-wait-modal').modal('hide');

                if (data.ProcedureProfile != null) {
                    if (requiredSortField != null)
                        data.ProcedureProfile.Items = _.orderBy(data.ProcedureProfile.Items, [requiredSortField], [requiredSortDir]);
                    if (traySortField != null)
                        data.ProcedureProfile.TrayCategories = _.orderBy(data.ProcedureProfile.TrayCategories, [traySortField], [traySortDir]);

                    $('#procedure-profile-name').html(data.ProcedureProfile.ProcedureProfileName);

                    aggregateCategories(data.ProcedureProfile);
                    populateSurgeonDropDown();

                    $('#tray-instruments-pnl').html(compiledTray(data));
                    $('#required-pnl').html(compiledRequired(data));
                } else {
                    $('#procedure-profile-name').html('New procedure profile');

                    $('#tray-procedure-pnl').html('Save new procedure profile before proceeding');
                    $('#tray-specialty-pnl').html('Save new procedure profile before proceeding');
                    $('#tray-shared-pnl').html('Save new procedure profile before proceeding');
                    $('#tray-instruments-pnl').html('Save new procedure profile before proceeding');
                    $('#required-pnl').html('Save new procedure profile before proceeding');
                }

                $('#tray-alignment-parameter-pnl').html(compiledAlignmentParameters({ ProcedureProfile: data.ProcedureProfile, ShowTrays: true }));
                $('#supply-alignment-parameter-pnl').html(compiledAlignmentParameters({ ProcedureProfile: data.ProcedureProfile, ShowCards: true }));

                if (procedureProfileId != null) {
                    runProcedureProfileChartReport();
                    runProfileTrayAlignmentReport();
                    runProfileSupplyAlignmentReport();
                }

                // restore persistent fields
                $('#location-filter-select').val(_locationFilter);

                $.each($('select.initializable'),
                    function (index, select) {
                        var $select = $(select);
                        $select.val($select.data('original-value').toString().split(','));
                    });

                $('.select2').select2({ width: '400px' });
            });
        };

        var aggregateCategories = function (procedureProfile) {
            procedureProfile.TrayCategories = new Array();
            procedureProfile.SupplyCategories = new Array();
            
            $.each(_.groupBy(procedureProfile.TrayItems, 'Category'), function (category, items) {
                procedureProfile.TrayCategories.push({
                    Category: category,
                    Quantity: _.sumBy(items, 'Quantity'),
                    Items: items
                });
            });
            $.each(_.groupBy(procedureProfile.Items, 'Category'), function (category, items) {
                procedureProfile.SupplyCategories.push({
                    Category: category,
                    Quantity: _.sumBy(items, 'Quantity'),
                    Items: items
                });
            });

            procedureProfile.Quantity = _.sumBy(procedureProfile.TrayCategories, 'Quantity');
        };

        var createProcedureProfile = function (e) {
            procedureProfileId = null;
            refreshPage();

            $('.hidden-tab').show();
            $('[href="#tab-profile"]').tab('show');
            $('[href="#root-summary"]').tab('show');
        };

        var loadProcedureProfile = function (e) {
            procedureProfileId = $(this).data('id');
            refreshPage();

            $('.hidden-tab').show();
            $('[href="#tab-dashboard"]').tab('show');
            $('[href="#root-dashboard"]').tab('show');
        };

        var deleteProcedureProfile = function (e) {
            e.preventDefault();

            var $row = $(this).closest('tr');
            var procedureProfileId = $row.data('id');

            var proceed = confirm('Inactivate this procedure profile?');
            if (!proceed) return;

            procedureProfile.deleteProcedureProfile(procedureProfileId, function (data) {
                loadProfiles();
            });
        };

        var showProfileListEdit = function (e) {
            e.preventDefault();

            var $row = $(this).closest('tr');
            var $editRow = $row.next();

            $row.addClass('hidden');
            $editRow.removeClass('hidden');
        };

        var saveProfileListEdit = function (e) {
            e.preventDefault();

            var $row = $(this).closest('tr');
            var procedureProfileId = $row.data('id');
            var name = $row.find('.profile-name-edit').val();
            var categoryId = $row.find('.profile-category-edit').val();
            var ownerId = $row.find('.profile-owner-edit').val();

            procedureProfile.updateProcedureProfile(procedureProfileId, name, categoryId, ownerId, function (data) {
                loadProfiles();
            });
        };

        var filterProfileList = function (e) {
            var categoryId = $('#profile-category-filter').val();
            var ownerId = $('#profile-owner-filter').val();
            var specialtyId = $('#profile-specialty-filter').val();
            if (categoryId != '') categoryId = parseInt(categoryId);
            if (ownerId != '') ownerId = parseInt(ownerId);
            if (specialtyId != '') specialtyId = parseInt(specialtyId);

            var filterProfiles = new Array();
            $.each(_profiles, function (idx, profile) {
                profile.FilteredSpecialties = new Array();
                $.each(profile.Specialties, function (specialtyIdx, specialty) {
                    if (specialtyId == '' || specialty.SpecialtyID == specialtyId) {
                        profile.FilteredSpecialties.push(specialty);
                    }
                });

                // Don't include if no specialties
                if (profile.FilteredSpecialties.length == 0)
                    return;

                if (categoryId != '' && profile.ProcedureCategoryID != categoryId) {
                    return;
                }
                if (ownerId != '' && profile.OwnerID != ownerId) {
                    return;
                }

                filterProfiles.push(profile);
            });

            var context = {
                Profiles: filterProfiles,
                ProcedureProfileCategories: _profileCategories,
                Specialties: _specialties,
                Providers: _providers
            }

            $('#procedure-profile-list').html(compiledProcedureProfileList(context));

            $('#profile-category-filter').val(categoryId);
            $('#profile-owner-filter').val(ownerId);
            $('#profile-specialty-filter').val(specialtyId);

            $.each($('#procedure-profile-list select.initializable'),
                function (index, select) {
                    var $select = $(select);
                    $select.val($select.data('original-value').toString().split(','));
                });
        };

        var saveProcedureProfile = function () {
            var profileName = $('#procedure-name').val();
            var specialties = new Array();
            var cardCategories = new Array();

            if (profileName == '') {
                alert('Provide profile name');
                return;
            }

            $.each($('.specialty-select'), function (idx, dom) {
                var specialtyId = $(dom).val();
                if (specialtyId != '') {
                    specialties.push(specialtyId);
                }
            });
            $.each($('.card-category-select'), function (idx, dom) {
                var cardCategoryId = $(dom).val();
                if (cardCategoryId != '') {
                    cardCategories.push(cardCategoryId);
                }
            });

            $('#please-wait-modal').modal('show');
            procedureProfile.saveProcedureProfile(procedureProfileId, profileName, _locationFilter, cardCategories, specialties, function (data) {
                if (procedureProfileId == null) {
                    window.location.replace('procedure-profile.html?procedureProfileId=' + data);
                } else {
                    $('#please-wait-modal').modal('hide');
                    alert('Saved');
                }
            });
        };

        var saveProfileDashboard = function (e) {
            e.preventDefault();

            var profileCards = new Array();
            var profileTrays = new Array();
            var profileProposals = new Array();
            
            $.each($('#profile-card-pnl').find('.card-select'), function (idx, dom) {
                var cardId = $(dom).val();
                if (cardId != '')
                    profileCards.push(cardId);
            });
            $.each($('#profile-tray-pnl').find('.profile-tray'), function (idx, dom) {
                if (trayId != '') {
                    var trayType = $(dom).find('.tray-type').val();
                    var trayId = $(dom).find('.tray-select').val();

                    if (trayType == 'proposed')
                        profileProposals.push(trayId);
                    else
                        profileTrays.push(trayId);
                }
            });

            $('#please-wait-modal').modal('show');
            procedureProfile.updateProcedureProfileDashboard(procedureProfileId, _locationFilter, profileCards, profileTrays, profileProposals, function (data) {
                $('#please-wait-modal').modal('hide');
                refreshPage();
            });
        };

        var addCard = function (e) {
            e.preventDefault();

            $('#secondary-card').children().first().clone().appendTo('#profile-card-pnl');

            var $cardPicker = $('#profile-card-pnl').find('select.card-select');
            $cardPicker.select2({});
            setupCardPicker($cardPicker);
        };

        var addTray = function (e) {
            e.preventDefault();

            $('#secondary-tray').children().first().clone().appendTo('#profile-tray-pnl');

            var $trayPicker = $('#profile-tray-pnl').find('select.tray-select');
            $trayPicker.select2({});
            setupTrayPicker($trayPicker);
        };

        var removeCard = function (e) {
            e.preventDefault();

            $(this).closest('.profile-card').remove();
        };

        var removeTray = function (e) {
            e.preventDefault();

            $(this).closest('.profile-tray').remove();
        };

        var refreshTrayList = function (e) {
            var type = $(this).val();
            var $select = $(this).closest('.profile-tray').find('.tray-select');

            $select.empty();

            var data = Array();
            if (type == 'proposed') {
                data = _.map(_proposed, function (el) {
                    return { id: el.TrayProposalID, text: el.TrayName };
                });
            } else {
                data = _.map(_trays, function (el) {
                    return { id: el.ItemID, text: el.ItemDescription };
                });
            }


            $select.select2({
                'data': data, width: '400px'
            });

            $select.val('');
            $select.trigger('change');
        };

        var addProcedureSpecialty = function (e) {
            e.preventDefault();

            $('#secondary-service-line').children().first().clone().appendTo('#specialty-pnl');
        };

        var removeProcedureSpecialty = function (e) {
            e.preventDefault();

            $(this).closest('.input-group').remove();
        };

        var addCardCategory = function (e) {
            e.preventDefault();

            $('#secondary-card-category').children().first().clone().appendTo('#card-category-pnl');
        };

        var removeCardCategory = function (e) {
            e.preventDefault();

            $(this).closest('.input-group').remove();
        };

        var addCompareCard = function (e) {
            e.preventDefault();

            $('#compare-card-template').children().first().clone().appendTo('#compare-card-list-pnl');
        };

        var addCompareTray = function (e) {
            e.preventDefault();

            $('#compare-tray-template').children().first().clone().appendTo('#compare-tray-pnl');
        };

        var addCompareCardCategory = function (e) {
            e.preventDefault();

            $('#compare-card-category-template').children().first().clone().appendTo('#compare-card-category-pnl');
        };

        var removeCompareOption = function (e) {
            e.preventDefault();

            $(this).closest('.input-group').remove();
        };

        var runProcedureProfileChartReport = function (e) {
            var type = $(this).data('type');

            if (type == 'PDF') {
                $('#please-wait-modal').modal('show');

                procedureProfile.getProcedureProfileChartExport(procedureProfileId, type, function (data) {
                    $('#please-wait-modal').modal('hide');

                    var filename = 'Procedure Profile.' + type;
                    var contentType = 'data: application/' + type;
                    download(data, filename, contentType);
                });
            } else {
                procedureProfile.getProcedureProfileChart(procedureProfileId, function (data) {
                    $('#chart-pnl').html(compiledReportTemplate(data));
                });
            }
        };

        var runProfileTrayAlignmentReport = function (e) {
            var type = $(this).data('type');

            var $params = $('#tray-alignment-parameter-pnl');
            var orderBy = $params.find('.alignment-order-by').val();

            var cardId = $.map($params.find('.template-card:checked'), function (card) {
                return $(card).data('id');
            });
            var trayId = $.map($params.find('.template-tray:checked'), function (tray) {
                return $(tray).data('id');
            });

            if (type == 'PDF') {
                $('#please-wait-modal').modal('show');

                procedureProfile.getProcedureProfileTrayAlignmentExport(procedureProfileId, cardId, trayId, orderBy, type, function (data) {
                    $('#please-wait-modal').modal('hide');

                    var filename = 'Tray Alignment.' + type;
                    var contentType = 'data: application/' + type;
                    download(data, filename, contentType);
                });
            } else {
                $('#tray-alignment-summary-pnl').html('Loading profile');
                $('#tray-alignment-pnl').html('');
                procedureProfile.getProcedureProfileTrayAlignment(procedureProfileId, cardId, trayId, orderBy, function (data) {
                    $('#tray-alignment-summary-pnl').html(compiledAlignmentSummary(data.Summary));
                    $('#tray-alignment-pnl').html(compiledHorizontalReportTemplate(data.Images));
                });
            }
        };

        var runProfileSupplyAlignmentReport = function (e) {
            var type = $(this).data('type');

            var $params = $('#supply-alignment-parameter-pnl');
            var orderBy = $params.find('.alignment-order-by').val();

            var cardId = $.map($params.find('.template-card:checked'), function (card) {
                return $(card).data('id');
            });
            var trayId = $.map($params.find('.template-tray:checked'), function (tray) {
                return $(tray).data('id');
            });

            if (type == 'PDF') {
                $('#please-wait-modal').modal('show');

                procedureProfile.getProcedureProfileSupplyAlignmentExport(procedureProfileId, cardId, trayId, orderBy, type, function (data) {
                    $('#please-wait-modal').modal('hide');

                    var filename = 'Supply Alignment.' + type;
                    var contentType = 'data: application/' + type;
                    download(data, filename, contentType);
                });
            } else {
                $('#supply-alignment-summary-pnl').html('Loading profile');
                $('#supply-alignment-pnl').html('');
                procedureProfile.getProcedureProfileSupplyAlignment(procedureProfileId, cardId, trayId, orderBy, function (data) {
                    $('#supply-alignment-summary-pnl').html(compiledAlignmentSummary(data.Summary));
                    $('#supply-alignment-pnl').html(compiledHorizontalReportTemplate(data.Images));
                });
            }
        };

        var addVennCard = function (e) {
            e.preventDefault();

            $('#venn-card-template').children().first().clone().appendTo('#venn-card-list-pnl');
        };

        var removeVennCard = function (e) {
            e.preventDefault();

            $(this).closest('.input-group').remove();
        };

        var addVennTray = function (e) {
            e.preventDefault();

            $('#venn-tray-template').children().first().clone().appendTo('#venn-tray-list-pnl');
        };

        var removeVennTray = function (e) {
            e.preventDefault();

            $(this).closest('.input-group').remove();
        };

        var showAddProcedureModal = function () {
            $('#add-procedure-modal').modal('show');
            var $procedureCode = $('#add-procedure-select');
            $procedureCode.empty();

            procedureProfile.getCptCodes(function (data) {
                var option = '';
                for (var i = 0; i < data.length; i++) {
                    option += '<option value="' + data[i].CPTCode + '">' + data[i].CPTCode + ' - ' + data[i].ProcedureDescription + '</option>';
                }
                $procedureCode.append(option);
            });
        };

        var showTrayRequestModal = function (e) {
            $('#additional-email').html('');

            $('#tray-request-modal').modal('show');
        };

        var sendTrayRequestEmail = function (e) {
            var success = true;
            var emails = $.map($('#tray-request-modal .tray-request-email'), function (dom) {
                var email = $(dom).val();
                if (email == '') return null;
                if (checkEmail(email)) return email;
                success = false;

                return null;
            });

            if (!success) {
                alert('Email is invalid');
                return;
            }
            if (emails.length == 0) {
                alert('No emails provided');
                return;
            }

            $('#tray-request-modal').modal('hide');
            procedureProfile.trayRequestEmail(procedureProfileId, emails, function (data) {
                alert('Emails sent');
            });
        };

        var checkEmail = function (email) {
            var re =
                /^(([^<>()\[\]\\.,;:\s@"]+(\.[^<>()\[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
            return re.test(String(email).toLowerCase());
        };

        var addTrayRequestEmail = function (e) {
            e.preventDefault();

            var $template = $('#additional-email-row .row').clone().appendTo('#additional-email');
        };

        var removeTrayRequestEmail = function (e) {
            e.preventDefault();

            $(this).closest('.row').remove();
        };

        var showAddItemModal = function (e) {
            e.preventDefault();

            $('#add-item-modal').modal('show');

            loadAddItemModal();
        };

        var showAddCardModal = function (e) {
            e.preventDefault();

            $('#add-card-modal').modal('show');

            loadCards();
        };

        var loadAddItemModal = function () {
            var itemType = $('#item-type-select').val();
            var $item = $('#add-item-select');

            loadItems(itemType, $item);
        };

        var showAddComparableModal = function (e) {
            e.preventDefault();

            var $row = $(this).closest('tr');
            var itemType = $row.data('type');
            var itemId = $row.data('id');
            var trayId = $row.data('tray');
            var $modal = ((itemType == 'I') ? $('#add-comparable-instrument-modal') :  $('#add-comparable-item-modal'));

            var $item = $modal.find('.add-comparable-select');

            $modal.find('.existing-item').show();
            $modal.find('.new-item').hide();
            $modal.modal('show');

            $modal.find('.save-comparable-btn').data('status', 'E');
            $modal.find('.save-comparable-btn').data('id', itemId);
            $modal.find('.save-comparable-btn').data('tray', trayId);

            if (itemType != 'I')
                loadTrays($modal.find('.add-comparable-tray'), $item);
            else
                loadItems(itemType, $item);
        };

        var showImportTrayModal = function (e) {
            e.preventDefault();

            $('#add-tray-modal').modal('show');

            var $tray = $('#add-tray-select');
            $tray.empty();

            item.find('tray', null, null, function (data) {
                var option = '';
                for (var i = 0; i < data.length; i++) {
                    option += '<option value="' + data[i].ItemID + '">' + data[i].ItemDescription + '</option>';
                }
                $tray.append(option);
            });
        };

        var showImportTrayGroupModal = function (e) {
            e.preventDefault();

            $('#add-tray-group-modal').modal('show');

            var $tray = $('#add-tray-group-select');
            $tray.empty();

            item.find('tray-group', null, null, function (data) {
                var option = '';
                for (var i = 0; i < data.length; i++) {
                    option += '<option value="' + data[i].ItemID + '">' + data[i].ItemDescription + '</option>';
                }
                $tray.append(option);
            });
        };

        var showImportFileModal = function (e) {
            e.preventDefault();

            $('#import-tray-modal').modal('show');
        };

        var downloadImportSample = function (e) {
            e.preventDefault();

            procedureProfile.downloadImportSample(function (data) {
                var filename = 'TrayImportSample.csv';
                var contentType = 'data: application/csv';
                download(data, filename, contentType);
            });
        };

        var sortComparison = function (e) {
            e.preventDefault();

            var $target = $(this);
            comparisonSortField = $target.data('sort-by');
            comparisonSortDir = $target.data('sort-dir');

            runDashboardComparison();
        };

        var sortRequired = function (e) {
            e.preventDefault();

            var $target = $(this);
            requiredSortField = $target.data('sort-by');
            requiredSortDir = $target.data('sort-dir');

            refreshPage();
        };

        var sortTray = function (e) {
            e.preventDefault();

            var $target = $(this);
            traySortField = $target.data('sort-by');
            traySortDir = $target.data('sort-dir');

            refreshPage();
        };

        var showAddStepModal = function (e) {
            $('#add-flow-step-modal').modal('show');

            var $select = $('#new-step-select');
            $select.empty();

            flows.getSteps(function (data) {
                $.each(data, function () {
                    var html = '<option value="' + this.StepID + '">' + this.StepName + '</option>';
                    $select.append(html);
                });
            });
        };

        var saveFlowStepChanges = function (e) {
            var steps = new Array();

            $.each($('tr.flow-step'), function (idx, dom) {
                var $dom = $(dom);

                steps.push({
                    StepID: $dom.data('id'),
                    Sequence: $dom.find('.step-sequence').val(),
                    Duration: $dom.find('.step-duration').val()
                });
            });

            procedureProfile.updateProcedureProfileFlowSteps(procedureProfileId, steps, function (data) {
                refreshPage();
            });
        };

        var saveAddFlowStep = function (e) {
            var $modal = $('#add-flow-step-modal');
            var stepId = $modal.find('#new-step-select').val();
            var duration = $modal.find('#new-step-duration').val();

            $modal.modal('hide');
            procedureProfile.addProcedureProfileFlowStep(procedureProfileId, stepId, duration, function (data) {
                refreshPage();
            });
        };

        var deleteFlowStep = function (e) {
            e.preventDefault();

            var proceed = confirm('Delete this step?');
            if (!proceed) return;

            var stepId = $(this).closest('tr').data('id');

            procedureProfile.deleteProcedureProfileFlowStep(procedureProfileId, stepId, function (data) {
                refreshPage();
            });
        };

        var loadItems = function (itemType, $item) {
            $item.empty();

            procedureProfile.getItems(_locationFilter, function (data) {
                var option = '';
                for (var i = 0; i < data.length; i++) {
                    option += '<option value="' + data[i].ItemID + '">' + data[i].ItemDescription + '</option>';
                }
                $item.append(option);
            });
        };

        var loadTrays = function ($tray, $item) {
            $tray.empty();

            var option = '';
            for (var i = 0; i < _trays.length; i++) {
                option += '<option value="' + _trays[i].ItemID + '">' + _trays[i].ItemDescription + '</option>';
            }
            $tray.append(option);

            $item.empty();
            $item.append('<option value=""></option>');
        };

        var setComparableTrayFilter = function () {
            var $modal = $(this).closest('.modal');
            var $tray = $(this);
            var $item = $modal.find('.add-comparable-select');

            $item.empty();
            $item.append('<option value=""></option>');
            if ($tray.val() == '')
                return;

            procedureProfile.getTrayItems($tray.val(), function (data) {
                var option = '';
                for (var i = 0; i < data.length; i++) {
                    var instrument = data[i];
                    option += '<option value="' + instrument.TrayItemID + '|' + instrument.InstrumentID + '">' +
                        instrument.TrayName + ' - ' + instrument.ItemDescription + '</option>';
                }
                $item.append(option);
            });
        };

        var loadCards = function () {
            var $card = $('#add-card-select');
            setupCardPicker($card);
        };

        var setupCardPicker = function ($select) {
            $select.val('')
                .select2({
                    width: '400px',
                    ajax: {
                        delay: 250,
                        url: OpFlow.ApiBaseUrl + '/api/card/cardsPagedInternal',
                        headers: {
                            'Authorization': 'Bearer ' + localStorage.access_token,
                            'Content-Type': 'application/json'
                        }
                    }
                });
    };

    var setupTrayPicker = function ($select) {
        $select.val('')
            .select2({
                width: '400px',
                ajax: {
                    delay: 250,
                    url: OpFlow.ApiBaseUrl + '/api/internal/traysPagedInternal',
                    headers: {
                        'Authorization': 'Bearer ' + localStorage.access_token,
                        'Content-Type': 'application/json'
                    }
                }
            });
    };

        var populateSurgeonDropDown = function () {
            var specialtyId = $('#comparison-specialty').val();

            $('#comparison-surgeon').empty();
            $('#comparison-surgeon').append($('<option value=""></option'));
            $.each(_surgeons, function (i, surgeon) {
                if (specialtyId == null || $.inArray(surgeon.SpecialtyID, specialtyId) >= 0) {
                    $('#comparison-surgeon').append($('<option>', {
                        value: surgeon.UserID,
                        text: surgeon.LastName + ', ' + surgeon.FirstName
                    }));
                }
            });
        };

        var runDashboardComparison = function() {
            var specialtyId = $('#comparison-specialty').val();
            var cardCategoryId = $('#comparison-card-category').val();
            var surgeonId = $('#comparison-surgeon').val();
            var proposalId = $('#comparison-proposal').val();
            var group = $('#comparison-group').val();

            $('#please-wait-modal').modal('show');
            procedureProfile.getDashboardComparison(procedureProfileId, _locationFilter, specialtyId, cardCategoryId, surgeonId, proposalId, group, function (data) {
                $('#please-wait-modal').modal('hide');

                if (comparisonSortField != null) {
                    $.each(data.Results, function (idx, category) {
                        category.Groups = _.orderBy(category.Groups, [comparisonSortField], [comparisonSortDir]);
                    });
                }

                $('#dashboard-comparison-result-pnl').html(compiledDashboardComparisonResult(data));
            });
        };

        var compareCard = function () {
            var cardArray = new Array();
            var trays = new Array();
            var cardCategories = new Array();
            $.each($('.card-compare-select'), function (idx, dom) {
                var $card = $(dom);
                if ($card.val() != '') {
                    cardArray.push($card.val());
                }
            });
            $.each($('.tray-compare-select'), function (idx, dom) {
                var $tray = $(dom);
                if ($tray.val() != '') {
                    trays.push($tray.val());
                }
            });
            $.each($('.card-category-compare-select'), function (idx, dom) {
                var $tray = $(dom);
                if ($tray.val() != '') {
                    cardCategories.push($tray.val());
                }
            });

            if (cardArray.length == 0 && trays.length == 0 && cardCategories.length == 0) {
                alert('Please provide compare filters');
                return;
            }

            $('#please-wait-modal').modal('show');
            procedureProfile.getProcedureProfileCompare(procedureProfileId, _locationFilter, cardArray, trays, cardCategories, function (data) {
                $('#please-wait-modal').modal('hide');

                $('#compare-card-pnl').html(compiledCardComparisonList(data));
            });
        };

        var associateCard = function () {
            var profileCards = new Array();
            var profileTrays = new Array();

            $.each($('.card-compare-select'), function (idx, dom) {
                var $card = $(dom);
                if ($card.val() != '') {
                    profileCards.push($card.val());
                }
            });
            $.each($('.tray-compare-select'), function (idx, dom) {
                var $tray = $(dom);
                if ($tray.val() != '') {
                    profileTrays.push($tray.val());
                }
            });

            if (profileCards.length == 0 && profileTrays.length == 0) {
                alert('No associations selected');
                return;
            }
            var proceed = confirm('Associate cards to profile?');
            if (!proceed)
                return;

            var profileProposals = new Array();

            $.each($('#profile-card-pnl').find('.card-select'), function (idx, dom) {
                var cardId = $(dom).val();
                if (cardId != '')
                    profileCards.push(cardId);
            });
            $.each($('#profile-tray-pnl').find('.profile-tray'), function (idx, dom) {
                if (trayId != '') {
                    var trayType = $(dom).find('.tray-type').val();
                    var trayId = $(dom).find('.tray-select').val();

                    if (trayType == 'proposed')
                        profileProposals.push(trayId);
                    else
                        profileTrays.push(trayId);
                }
            });
            
            procedureProfile.updateProcedureProfileDashboard(procedureProfileId, _locationFilter, profileCards, profileTrays, profileProposals, function (data) {
                refreshPage();
            });
        };

        var casePreferenceSpecialtyFilter = function () {
            var localSurgeons = _.filter(_surgeons, { LocationID: OpFlow.AuthorizedUser.LocationID });

            var specialtyProcedures = _procedures;
            var specialtySurgeons = localSurgeons;

            var masterSpecialtyId = $('#case-preferences-specialty').val();
            if (masterSpecialtyId != '') {
                masterSpecialtyId = parseInt(masterSpecialtyId);

                specialtyProcedures = _.filter(_procedures, { SpecialtyID: masterSpecialtyId });
                specialtySurgeons = _.filter(localSurgeons, { MasterSpecialtyID: masterSpecialtyId });
            }             

            procedureProfile.getCardCategoriesBySpecialty(masterSpecialtyId, function (cardCategories) {
                var data = {
                    Specialties: _specialties,
                    Procedures: specialtyProcedures,
                    LocalSurgeons: specialtySurgeons,
                    ProcedureProfile: _procedureProfile,
                    CardCategories: cardCategories
                }
                $('#case-preferences-pnl').html(compiledCasePreferences(data));
                $('#case-preferences-specialty').val(masterSpecialtyId);

                $('#case-preferences-pnl .select2').select2({width: '400px'});
            });
        };

        var filterCasePreferencesOpp = function () {
            var specialtyId = $('#case-preferences-specialty').val();
            var procedureId = $('#case-preferences-procedure').val();
            var cardCategoryId = $('#case-preferences-card-category').val();
            var surgeonId = $('#case-preferences-surgeon').val();

            $('#please-wait-modal').modal('show');
            procedureProfile.filterCasePreferencesOpp(specialtyId, procedureId, cardCategoryId, surgeonId, function (data) {
                $('#please-wait-modal').modal('hide');

                $('#case-preferences-results-pnl').html(compiledCasePreferencesFilter(data));
                $('#case-preferences-results-pnl .select2').select2({ width: '400px' });
            });
        };

        var promptCasePreferencesEmail = function () {
            var procedureProfileId = $('#case-preferences-profile').val();
            var proposalId = $('#case-preferences-proposed').val();
            var trayId = $('#case-preferences-tray').val();

            if (procedureProfileId == null || procedureProfileId.length == 0) {
                alert('Please provide report criteria');
                return;
            }

            $('#case-preferences-email-modal').modal('show');
        };

        var sendCasePreferencesEmail = function () {
            var procedureProfileId = $('#case-preferences-profile').val();
            var proposalId = $('#case-preferences-proposed').val();
            var trayId = $('#case-preferences-tray').val();
            var email = $('#case-preferences-email').val();

            if (!checkEmail(email)) {
                alert('Please provide valid email');
                return;
            }
            if (procedureProfileId == null || procedureProfileId.length == 0) {
                alert('Please provide report criteria');
                return;
            }

            $('#case-preferences-email-modal').modal('hide');
            $('#please-wait-modal').modal('show');
            procedureProfile.emailCasePreferencesOpp([OpFlow.AuthorizedUser.LocationID], procedureProfileId, proposalId, trayId, email, function (data) {
                $('#please-wait-modal').modal('hide');

                alert('Email sent');
            });
        };

        var checkEmail = function (email) {
            var re =
                /^(([^<>()\[\]\\.,;:\s@"]+(\.[^<>()\[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
            return re.test(String(email).toLowerCase());
        };

        var executeCasePreferencesOpp = function () {
            var format = $(this).data('format');

            var procedureProfileId = $('#case-preferences-profile').val();
            var proposalId = $('#case-preferences-proposed').val();
            var trayId = $('#case-preferences-tray').val();

            if (procedureProfileId == '' || proposalId == '' || trayId == '') {
                alert('Please report provide criteria');
                return;
            }

            $('#please-wait-modal').modal('show');
            if (format == 'png') {
                procedureProfile.executeCasePreferencesOpp([OpFlow.AuthorizedUser.LocationID], procedureProfileId, proposalId, trayId, function (data) {
                    $('#please-wait-modal').modal('hide');

                    $('#case-preferences-report-pnl').html(compiledCasePreferencesReport(data));
                });
            } else {
                procedureProfile.exportCasePreferencesOpp([OpFlow.AuthorizedUser.LocationID], procedureProfileId, proposalId, trayId, format, function (data) {
                    $('#please-wait-modal').modal('hide');

                    var filename = 'Case Prefences.' + format;
                    var contentType = 'data: application/' + format;
                    download(data, filename, contentType);
                });

            }
        };

        var compareVenn = function () {
            var cardList = new Array();
            var trayList = new Array();

            $.each($('.card-venn-select'), function (idx, dom) {
                var cardId = $(dom).val();
                if (cardId != '') {
                    cardList.push(cardId);
                }
            });
            $.each($('.tray-venn-select'), function (idx, dom) {
                var trayId = $(dom).val();
                if (trayId != '') {
                    trayList.push(trayId);
                }
            });

            if (cardList.Length == 0 && trayList.Length == 0) {
                alert('Please provide venn filters');
                return;
            }

            $('#venn-canvas').find('.venn-data,.venn-header').remove();

            $('#please-wait-modal').modal('show');
            procedureProfile.getProcedureProfileVenn(procedureProfileId, _locationFilter, cardList, trayList, function (data) {
                $('#please-wait-modal').modal('hide');
                $('#venn-canvas').show();

                $('#venn-summary').html(compiledVennDiagramDetail(data));
                
                vennProposedString(200, data.Proposed, 'venn-data venn-proposed');
                vennProposedString(1250, data.Card, 'venn-data venn-tray');
                vennProposedString(800, data.Shared, 'venn-data venn-shared');
            });
        };

        var vennProposedString = function (x, trays, className) {
            var canvas = d3.select('svg');
            var y = 220;

            $.each(trays, function (i, tray) {
                canvas.append('text')
                    .attr('x', x)
                    .attr('y', y)
                    .attr('fill', 'green')
                    .attr('class', 'venn-header')
                    .text(tray.TrayName);
                y += 20;
                canvas.append('text')
                    .attr('x', x)
                    .attr('y', y)
                    .attr('fill', 'green')
                    .attr('class', 'venn-header')
                    .text('Instrument - Quantity - Used - Cost');
                y += 20;

                $.each(tray.Instruments, function (idx, item) {
                    var text = canvas.append('text')
                        .attr('x', x)
                        .attr('y', y)
                        .attr('fill', item.Warning ? 'red' : 'blue')
                        .attr('class', className)
                        .attr('data-instrument-id', item.InstrumentID)
                        .attr('data-tray-id', item.TrayItemID)
                        .attr('data-quantity', item.Quantity)
                        .attr('data-instrument', item.ItemDescription)
                        .text(item.ItemDescription + ' - ' + item.Quantity + ' - ' + item.AvgUsed.toFixed(2) + ' - $' + item.UnitCost);

                    y += 20;
                });

                y += 20;
            });
        };

        var saveAddProcedure = function () {
            var cptCode = $('#add-procedure-select').val();

            $('#add-procedure-modal').modal('hide');
            
            procedureProfile.addProcedureProfileCpt(procedureProfileId, cptCode, function (data) {
                refreshPage();
            });
        };

        var saveAddItem = function () {
            var itemType = $('#item-type-select').val();
            var itemId = $('#add-item-select').val();
            var quantity = $('#add-item-qty').val();

            if (quantity == '') {
                alert('Provide item quantity');
                return;
            }

            $('#add-item-modal').modal('hide');

            procedureProfile.updateProcedureProfileItem(procedureProfileId, itemType, itemId, '-1', quantity, function (data) {
                refreshPage();
            });
        };

        var saveAddCard = function () {
            var cardId = $('#add-card-select').val();
            
            if (cardId == '') {
                alert('Select card');
                return;
            }

            $('#add-card-modal').modal('hide');

            procedureProfile.updateProcedureProfileCard(procedureProfileId, cardId, function (data) {
                refreshPage();
            });
        };

        var saveAddComparableItem = function () {
            var $modal = $(this).closest('.modal');

            var status = $(this).data('status');
            var itemId = $(this).data('id');
            var relatedItemId = $modal.find('.add-comparable-select').val();
            var itemName = $modal.find('.add-comparable-name').val();

            $modal.modal('hide');

            item.addComparableItem(status, itemId, relatedItemId, itemName, function (data) {
                refreshPage();
            });
        };

        var saveAddComparableInstrument = function () {
            var $modal = $(this).closest('.modal');

            var status = $(this).data('status');
            var instrumentId = $(this).data('id');
            var trayId = $(this).data('tray');

            var relatedInstrument = $modal.find('.add-comparable-select').val();

            if (relatedInstrumentId == '') {
                alert('Provide comparable instrument');
                return;
            }

            var relatedInstrumentId = relatedInstrument.split('|')[1];
            var relatedTrayId = relatedInstrument.split('|')[0];
            
            $modal.modal('hide');

            item.addComparableInstrument(status, instrumentId, trayId, relatedInstrumentId, relatedTrayId, function (data) {
                refreshPage();
            });
        };

        var showCreateComparable = function () {
            var $modal = $(this).closest('.modal');
            $modal.find('.existing-item').hide();
            $modal.find('.new-item').show();

            $modal.find('.add-comparable-name').val('');
            $modal.find('.save-comparable-btn').data('status', 'NEW');
        };

        var importTray = function () {
            var trayItemId = $('#add-tray-select').val();

            $('#add-tray-modal').modal('hide');
            
            procedureProfile.addProcedureProfileTray(procedureProfileId, trayItemId, function (data) {
                refreshPage();
            });
        };

        var importTrayGroup = function () {
            var trayGroupId = $('#add-tray-group-select').val();

            $('#add-tray-group-modal').modal('hide');

            procedureProfile.addProcedureProfileTrayGroup(procedureProfileId, trayGroupId, function (data) {
                refreshPage();
            });
        };

        var importTrayCsv = function () {
            var trayItemId = $('#add-tray-select').val();

            var fileSource = $('#import-file-source')[0];

            if (fileSource.files.length == 0) {
                alert('Please select a file to import');
                return;
            }

            var file = fileSource.files[0];

            var formData = new FormData();
            formData.append('filename', file, file.name);

            $('#import-tray-modal').modal('hide');
            $('#please-wait-modal').modal('show');

            procedureProfile.importTrayCsv(procedureProfileId, formData, function (data) {
                $('#please-wait-modal').modal('hide');

                refreshPage();
            });
        };

        var deleteProcedure = function (e) {
            e.preventDefault();

            var cptCode = $(this).data('id');

            var proceed = confirm('Remove this procedure?');

            if (!proceed) {
                return;
            }

            procedureProfile.deleteProcedureProfileCpt(procedureProfileId, cptCode, function (data) {
                refreshPage();
            });
        };

        var deleteItem = function (e) {
            e.preventDefault();

            var $row = $(this).closest('tr');
            var itemType = $row.data('type');
            var itemId = $row.data('id');

            var proceed = confirm('Remove this item?');

            if (!proceed) {
                return;
            }

            procedureProfile.deleteProcedureProfileItem(procedureProfileId, itemType, itemId, function (data) {
                refreshPage();
            });
        };

        var deleteTrayItem = function (e) {
            e.preventDefault();

            var $row = $(this).closest('tr');
            var itemId = $row.data('id');
            var trayItemId = $row.data('tray');
            
            var proceed = confirm('Remove this item?');

            if (!proceed) {
                return;
            }

            procedureProfile.deleteProcedureProfileTrayInstrument(procedureProfileId, itemId, trayItemId, function (data) {
                refreshPage();
            });
        };

        var deleteComparableItem = function (e) {
            e.preventDefault();
            var comparableItemId = $(this).data('id');
            
            var proceed = confirm('Remove this comparable item?');

            if (!proceed) {
                return;
            }

            item.deleteComparableItem(comparableItemId, function (data) {
                refreshPage();
            });
        };

        var deleteComparableInstrument = function (e) {
            e.preventDefault();
            var comparableInstrumentId = $(this).data('id');

            var proceed = confirm('Remove this comparable instrument?');

            if (!proceed) {
                return;
            }

            item.deleteComparableInstrument(comparableInstrumentId, function (data) {
                refreshPage();
            });
        };

        var saveEditItem = function (e) {
            e.preventDefault();

            var success = true;
            var items = new Array();
            $.each($('#required-item-tbl tr'), function (idx, tr) {
                var $row = $(tr);

                var quantity = $row.find('.item-qty').val();
                
                if (quantity == '') {
                    alert('Provide quantity for all items');
                    success = false;
                    return false;
                }

                items.push({
                    ItemType: $row.data('type'),
                    ItemID: $row.data('id'),
                    Quantity: quantity,
                    Category: $row.find('.item-category').val()
                });
            });

            // check data valid before proceeding
            if (!success)
                return;

            $('#please-wait-modal').modal('show');
            procedureProfile.updateProcedureProfileItem(procedureProfileId, items, function (data) {
                $('#please-wait-modal').modal('hide');
                refreshPage();
            });
        };
        var saveEditTrayItem = function (e) {
            e.preventDefault();

            var success = true;
            var items = new Array();

            $.each($('#profile-tray-tbl tr'), function (idx, tr) {
                var $row = $(tr);

                var quantity = $row.find('.item-qty').val();

                if (quantity == '') {
                    alert('Provide quantity for all items');
                    success = false;
                    return false;
                }

                items.push({
                    ItemId: $(this).data('id'),
                    TrayItemId: $(this).data('tray'),
                    Quantity: quantity,
                    Reason: $row.find('.item-reason').val(),
                    CategoryId: $row.find('.item-category').val()
                });
            });

            // check data valid before proceeding
            if (!success)
                return;

            $('#please-wait-modal').modal('show');
            procedureProfile.updateProcedureProfileTrayInstrument(procedureProfileId, items, function (data) {
                $('#please-wait-modal').modal('hide');
                refreshPage();
            });
        };
        var exportItemCsv = function (e) {
            e.preventDefault();

            $('#please-wait-modal').modal('show');
            procedureProfile.exportProcedureProfileItem(procedureProfileId, function (data) {
                $('#please-wait-modal').modal('hide');

                var filename = 'ProposedItems.csv';
                var contentType = 'data: application/csv';
                download(data, filename, contentType);
            });
        };
        var exportTrayCsv = function (e) {
            e.preventDefault();

            var $locationFilter = $('#export-profile-location-select');
            $locationFilter.empty();

            $.each(_locations, function (idx, location) {
                var option = '<option value="' + location.LocationID + '">' + location.LocationName + '</option>';
                $locationFilter.append(option);
            });

            $('#export-profile-btn').data('mode', 'export');
            $('#export-procedure-profile-modal').modal('show');            
        };
        var exportUnmappedTrayCsv = function (e) {
            e.preventDefault();

            var $locationFilter = $('#export-profile-location-select');
            $locationFilter.empty();

            $.each(_locations, function (idx, location) {
                var option = '<option value="' + location.LocationID + '">' + location.LocationName + '</option>';
                $locationFilter.append(option);
            });

            $('#export-profile-btn').data('mode', 'unnmapped');
            $('#export-procedure-profile-modal').modal('show');
        };
        var downloadProfileCsv = function (e) {
            e.preventDefault();

            var locationId = $('#export-profile-location-select').val();

            var mode = $(this).data('mode');

            $('#export-procedure-profile-modal').modal('hide'); 
            if (mode == 'export') {
                $('#please-wait-modal').modal('show');
                procedureProfile.exportProcedureProfileTrayInstrument(procedureProfileId, locationId, function (data) {
                    $('#please-wait-modal').modal('hide');

                    var filename = 'ProposedTray.csv';
                    var contentType = 'data: application/csv';
                    download(data, filename, contentType);
                });
            } else {
                $('#please-wait-modal').modal('show');
                procedureProfile.exportUnmappedProcedureProfileTrayInstrument(procedureProfileId, locationId, function (data) {
                    $('#please-wait-modal').modal('hide');

                    var filename = 'UnmappedInstruments.csv';
                    var contentType = 'data: application/csv';
                    download(data, filename, contentType);
                });
            }
        };

        // Initialize the page.
        init();

        // Public API
        return {};
});