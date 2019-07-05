/**
 * /useradmin.html page.
 */
define(['jquery', 
        'handlebars', 
        'downloadjs',
        'moment',
        'lodash',
        'datepicker',
        'select2',
        'opflow/model/tray-rationalization',
        'opflow/model/item',
        'text!opflow/view/tray-rationalization/tray-summary.html', 
        'text!opflow/view/tray-rationalization/tray-edit-modal-template.html', 
        'text!opflow/view/tray-rationalization/tray-custom-instrument.html', 
        'text!opflow/view/tray-rationalization/tray-history-list.html', 
        'text!opflow/view/tray-rationalization/tray-configuration-header.html', 
        'text!opflow/view/tray-rationalization/tray-configuration-item-list.html',   
        'text!opflow/view/tray-rationalization/tray-configuration-card-list.html',  
        'text!opflow/view/tray-rationalization/tray-comparison-header.html', 
        'text!opflow/view/tray-rationalization/tray-comparison-list.html',  
        'text!opflow/view/tray-rationalization/tray-detail-header.html', 
        'text!opflow/view/tray-rationalization/tray-detail-list.html',
        'text!opflow/view/tray-rationalization/tray-detail-additional.html',
        'text!opflow/view/tray-rationalization/tray-venn-header.html',    
        'text!opflow/view/tray-rationalization/tray-venn-list.html', 
        'text!opflow/view/tray-rationalization/tray-audit-list.html', 
        'text!opflow/view/tray-rationalization/tray-count-list.html', 
        'text!opflow/view/tray-rationalization/tray-approval-template.html', 
        'text!opflow/view/tray-rationalization/tray-audit-search-modal.html',
        'text!opflow/view/tray-rationalization/tray-audit-case-list.html',
        'text!opflow/view/tray-rationalization/tray-audit-summary-header.html',
        'text!opflow/view/tray-rationalization/tray-audit-summary-list.html',
        'text!opflow/view/tray-rationalization/manage-proposal-template.html', 
        'text!opflow/view/tray-rationalization/manage-proposal-items.html', 
        'text!opflow/view/tray-rationalization/analytics-modal-template.html' ], 
    function($, hbr, downloadjs, moment, lodash, datepicker, select2, trayRationalization, item,
        traySummaryTemplate, editModalTemplate, customInstrumentTemplate, trayHistoryTemplate,
        configurationHeaderTemplate, configurationItemListTemplate, configurationCardListTemplate, 
        comparisonHeadertemplate, comparisonListTemplate, 
        detailHeadertemplate, detailListTemplate, detailAdditionalTemplate, vennHeaderTemplate, vennListTemplate, 
        auditListTemplate, countListTemplate, approvalTemplate, auditSearchModal, auditCaseListTemplate,
        auditSummaryHeader, auditSummaryListTemplate,
        manageProposalTemplate, manageProposalItems, analyticsModalTemplate) {

        var compiledTraySummaryTemplate = hbr.compile(traySummaryTemplate);
        var compiledModalTemplate = hbr.compile(editModalTemplate);
        var compiledCustomInstrumentTemplate = hbr.compile(customInstrumentTemplate);
        var compiledHistoryTemplate = hbr.compile(trayHistoryTemplate);
        var compiledConfigHdr = hbr.compile(configurationHeaderTemplate);
        var compiledConfigItemList = hbr.compile(configurationItemListTemplate);
        var compiledConfigCardList = hbr.compile(configurationCardListTemplate);
        var compiledCompareHdr = hbr.compile(comparisonHeadertemplate);
        var compiledCompareList = hbr.compile(comparisonListTemplate);
        var compiledDetailHdr = hbr.compile(detailHeadertemplate);
        var compiledDetailList = hbr.compile(detailListTemplate);
        var compiledDetailAdditional = hbr.compile(detailAdditionalTemplate);
        var compiledVennHdr = hbr.compile(vennHeaderTemplate);
        var compiledVennList = hbr.compile(vennListTemplate);
        var compiledAuditList = hbr.compile(auditListTemplate);
        var compiledCountList = hbr.compile(countListTemplate);
        var compiledApprovalTemplate = hbr.compile(approvalTemplate);
        var compiledAuditSearch = hbr.compile(auditSearchModal);
        var compiledAuditCaseList = hbr.compile(auditCaseListTemplate);
        var compiledAuditSummaryHdr = hbr.compile(auditSummaryHeader);
        var compiledAuditSummaryList = hbr.compile(auditSummaryListTemplate);

        var compiledManageProposal = hbr.compile(manageProposalTemplate);
        var compiledManageProposalItems = hbr.compile(manageProposalItems);
        var compiledAnalyticsModalTemplate = hbr.compile(analyticsModalTemplate);

        var proposals = null;
        var specialties = null;
        var categories = null;
        var eponyms = null;
        var types = null;
        var trays = null;
        var collections = null;
        var surgeons = null;
        var cards = null;
        var questions = null;
        var vendor = false;

        var proposedTray = null;
    /**
     * Initialize the page.
     * @return void
     */
    var init = function() {

        $('#config').on('change', '.configure-tray-filter', toggleTrayFilter);
        $('.content-wrapper').on('click', '.tray-audit-process-btn', showAuditProcess);
        
        $('#tray-configuration-header').on('change', '.configure-tray-select', setupConfiguration);
        $('#tray-configuration-header').on('click', '#delete-proposal-btn', deleteTrayProposal);
        $('#tray-configuration-header').on('click', '#manage-tray-btn', manageProposals);
        $('#tray-configuration-header').on('click', '#instrument-tray-btn', customInstrument);
        $('#tray-configuration-header').on('click', '#edit-proposed-tray-btn', editTrayProposal);
        $('#tray-configuration-header').on('click', '#tray-status-history-btn', showTrayStatusHistory);
        $('#config').on('click', '.new-tray-btn', createProposal);
        $('#cards').on('click', '.sort-arrow', sortCards);
        
        $('#tray-configuration-list').on('click', '.save-configuration-btn', saveTrayConfigurationInstruments);
        $('#tray-configuration-list').on('click', '.export-configuration-btn', exportTrayConfiguration);
        $('#tray-configuration-list').on('click', '.save-tray-card-btn', saveTrayCardConfiguration);
        $('#tray-configuration-list').on('click', '.export-configuration-card-btn', exportCardConfiguration);
        $('#tray-configuration-list').on('change', '.config-overlap-pcnt', setupConfiguration);
        $('#tray-configuration-list').on('click', '.refresh-config-btn', setupConfiguration);
        $('#tray-configuration-list').on('click', '.configuration-all-chk', toggleConfigurationCard);
        $('#tray-configuration-list').on('click', '.item-delete', deleteProposedTrayInstrument);
        $('#tray-configuration-list').on('click', '#proposal-history-switch', toggleHistoryVisibility);
        
        $('#custom-instrument-modal').on('click', '.custom-instrument-btn', addCustomInstrument);
        $('#configure-tray-modal').on('click', '.filter-instrument-btn', loadConfigurationItems);
        $('#configure-tray-modal').on('click', '.add-tray-btn', addProposedTrayInstruments);
        
        $('#tray-comparison-header').on('change', '.compare-select', loadComparison);

        $('#tray-comparison-list').on('click', '.sort-arrow', sortComparison);

        $('#tray-detail-header').on('change', '.detail-specialty', changeDetailSpecialty);
        $('#tray-detail-header').on('change', '.detail-card', loadDetail);
        $('#tray-detail-header').on('change', '.detail-tray-type', filterDetailTray);
        $('#tray-detail-header').on('click', '.detail-add-tray-btn', addDetailTray);
        $('#tray-detail-header').on('click', '.detail-remove-tray-btn', removeDetailTray);
        
        $('#tray-detail-list').on('click', '.export-detail-btn', exportTrayDetail);
        $('#tray-detail-list').on('click', '.update-detail-btn', updateQuantityDetail);

        $('#audits').on('click', '.add-case-btn', showSearchAuditCase);
        $('#counts').on('click', '.add-case-btn', showSearchCountCase);
        $('#approval').on('click', '.summary-download-btn', downloadSummary);
        $('#approval').on('click', '.analytic-download-btn', showDownloadAnalytics);
        $('#approval').on('click', '.approval-upload-btn', uploadApproval);
        $('#approval').on('click', '.approval-download-btn', downloadApproval);

        $('#tray-audit-modal').on('click', '.audit-case-search-btn', searchAuditCase);
        $('#tray-audit-modal').on('click', '.add-selected-cases-btn', addAuditCases);
        $('#tray-audit-modal').on('change', '.audit-case-surgeon', auditSurgeonChanged);
        $('#tray-audit-list').on('click', '.case-audited-btn', markCaseAudited);
        $('#tray-audit-list').on('click', '.delete-audit-btn', deleteCaseAudit);
        $('#tray-audit-list').on('click', '#tray-audit-update-btn', updateAuditDetails);
        $('#tray-audit-list').on('click', '#tray-audit-export-btn', trayAuditExport);
        
        $('#tray-count-list').on('click', '#tray-count-update-btn', updateCountDetails);
        $('#tray-count-list').on('click', '#tray-count-export-btn', trayCountExport);
        $('#tray-count-list').on('click', '.delete-audit-btn', deleteCaseAudit);
        $('#tray-count-list').on('click', '.case-audited-btn', markCaseAudited);

        $('#venn-canvas').on('click', '.venn-data', editVennData);
        $('#edit-tray-instrument-modal').on('click', '.edit-proposed-item-btn', editProposedItem);
        $('#edit-tray-proposal-modal').on('click', '.edit-proposed-tray-btn', saveEditTrayProposal);
        $('#analytics-modal').on('click', '.download-analytics-btn', downloadAnalytics);
        
        $('#audit-summary').on('click', '.audit-summary-row', loadAuditSurgery);
        $('#audit-summary').on('click', '#summary-audit-export-btn', summaryAuditExport);
        $('#tray-audit-summary-header').on('change', '.audit-summary-filter', loadAuditSummary);
        $('#tray-audit-summary-header').on('dp.change', '.datepicker', loadAuditSummary);
        
        // Event handler for File Import submit button
        $('#file-upload-form').submit(function(e) {
            e.preventDefault();

            var target = $(this).data('type');
            uploadApprovalExecute(target);
        });

        refreshPage();
    };

    var captureDetail = function() {
        var trays = new Array();
        $.each($('.tray-detail-row'), function(idx, dom) {
            trays.push({
                Type: $(dom).find('.detail-tray-type').val(),
                ItemID: $(dom).find('.detail-tray').val()
            });
        });

        var result = {
            SpecialtyID: $('.detail-specialty').val(),
            CardID: $('.detail-card').val(),
            Trays: trays
        };

        return result;
    };

        var applyDetail = function(detailData) {
            if (detailData.SpecialtyID == null)
                return;

            $('.detail-specialty').val(detailData.SpecialtyID);
            changeDetailSpecialty();
            $('.detail-card').val(detailData.CardID);

            var trays = $('.tray-detail-row');
            $.each(detailData.Trays, function(idx, tray) { 
                if (trays.length <= idx) {
                    addDetailTray();
                    trays = $('.tray-detail-row');
                }
                var $tray = $(trays[idx]);
                $tray.find('.detail-tray-type').val(tray.Type);
                applyTrayDetailFilter($tray);
                $tray.find('.detail-tray').val(tray.ItemID);
            });
        };

    var refreshPage = function (trayProposalId) {
        var vennTray1 = $('.venn-tray-1').val();
        var vennTray2 = $('.venn-tray-2').val();
        var detailData = captureDetail();

        trayRationalization.getTrayRationalization(function(data) {
            proposals = data.Proposals;
            specialties = data.Specialties;
            categories = data.Categories;
            eponyms = data.Eponyms;
            types = data.Types;
            surgeons = data.Surgeons;
            trays = data.Trays;
            collections = data.Collections;
            cards = data.Cards;
            questions = data.Questions;
            vendor = data.Vendor;

            loadConfigHeader();

            $('#edit-tray-proposal-modal').html(compiledModalTemplate(data));
            $('#tray-comparison-header').html(compiledCompareHdr(data));
            $('#tray-detail-header').html(compiledDetailHdr(data));
            $('#tray-venn-header').html(compiledVennHdr(data));
            $('#tray-audit-modal').html(compiledAuditSearch(data));
            $('#tray-audit-summary-header').html(compiledAuditSummaryHdr(data));
            $('#analytics-modal').html(compiledAnalyticsModalTemplate(data)).find('.select2').select2({ width: '400px'});

            $('#audit-summary-start-date').val(moment().format('M/D/YYYY'));
            $('#audit-summary-end-date').val(moment().add(3, 'M').format('M/D/YYYY'));

            $('.venn-tray-1').val(vennTray1);
            $('.venn-tray-2').val(vennTray2);

            applyDetail(detailData);

            $('.datepicker').datetimepicker({
                format: 'MM/DD/YYYY'
            });

            if (trayProposalId != null) {
                $('.configure-tray-select').val(trayProposalId);
            }
            
            $('#tray-comparison-header .compare-tray').select2({ width: '400px' })
                .on('change', loadComparison);
            
            $('#tray-detail-header .select2').select2({ width: '400px' })
                .on('change', loadDetail);
            
            $('#tray-venn-header .select2').select2({ width: '400px' })
                .on('change', loadVenn);

            $('#tray-audit-modal .select2').select2({ width: '400px' });

            $('#tray-audit-summary-header .select2').select2({ width: '400px' })
                .on('change', loadAuditSummary);
            
            setupConfiguration();
            loadComparison();
            changeDetailSpecialty();
            loadVenn();
            loadAuditSummary();
        });
    };

        var getConfigInstruments = function() {
            var instruments = new Array();
            $.each($('#configure-tray-modal .config-row'),
                function() {
                    var $row = $(this);
                    var $checkbox = $row.find('.config-item-chk');
                    if ($checkbox.prop('checked')) {
                        instruments.push({
                            InstrumentID: $row.data('instrument-id'),
                            TrayItemID: $row.data('tray-item-id'),
                            Quantity: $row.data('quantity')
                        });
                    }
                });

            return instruments;
        };

        var addProposedTrayInstruments = function(e) {
            var instruments = getConfigInstruments();

            if (instruments.length == 0) {
                alert('No instruments selected for tray');
                return;
            }

            var trayName = $('.new-tray-name').val();
            var specialtyId = $('.new-tray-specialty').val();
            var $proposalDetail = $('.proposal-header');
            var proposedTrayId = $proposalDetail.data('proposed-tray-id');

            if (proposedTrayId == null) {
                if (trayName == '') {
                    alert('No name for new tray');
                    return;
                }
                if (specialtyId == '') {
                    alert('No specialty for new tray');
                    return;
                }
            }

            trayRationalization.addProposedTrayItems(proposedTrayId, trayName, instruments, function(proposedTrayId) {
                $('#configure-tray-modal').modal('hide');
                refreshPage(proposedTrayId);
            });
        };

        var createProposal = function(e) {
            showConfigureModal(null);
        };
        var manageProposals = function(e) {
            var proposedTrayId = $('.configure-tray-select').val();
            showConfigureModal(proposedTrayId);
        };
        var deleteTrayProposal = function(e) {
            e.preventDefault();
            var proceed = confirm('Delete this tray proposal?');

            if (!proceed)
                return;
            
            var trayProposalId = $('.configure-tray-select').val();
            trayRationalization.deleteTrayProposal(trayProposalId, function(data) {
                refreshPage(null);
            });
        };
        var showAuditProcess = function(e) {
            $('#audit-protocol-modal').modal('show');
        };
        var showTrayStatusHistory = function(e) {
            e.preventDefault();

            $('#tray-history-modal').modal('show');
            
            var trayProposalId = $('.configure-tray-select').val();
            trayRationalization.getStatusLog(trayProposalId, function(data) {
                if (data.length == 0) {
                    $('#tray-history-pnl').html('No history available');
                } else {
                    $('#tray-history-pnl').html(compiledHistoryTemplate(data));
                }
            });
        };
        var editTrayProposal = function(e) {
            $('#edit-tray-proposal-modal').modal('show');
        };
        var saveEditTrayProposal = function(e) {
            var trayProposalId = $('.configure-tray-select').val();
            var trayName = $('.edit-tray-name').val();
            var trayStatus = $('.edit-tray-status').val();
            var vendorId = $('.edit-tray-vendor').val();
            var specialtyId = $('.edit-tray-specialty').val();
            var phaseId = $('.edit-tray-phase').val();

            if (specialtyId == '') {
                alert('Specialty is required');
                return;
            }

            trayRationalization.updateTrayProposal(trayProposalId, trayName, trayStatus, vendorId, specialtyId, phaseId, function(data) {
                $('#edit-tray-proposal-modal').modal('hide');
                refreshPage(trayProposalId);
            });
        };
        var loadAuditSurgery = function(e) {
            var surgeryId = $(this).data('surgery-id');
            window.location.href = '/dashboard.html?surgeryId=' + surgeryId;
        };
        var customInstrument = function() {
            $('#custom-instrument-modal').modal('show');
            var body = $('#custom-instrument-modal .modal-body');
            body.html('Loading...');

            item.getInstruments(function(data) {
                body.html(compiledCustomInstrumentTemplate(data));
                body.find('.select2').select2({ width: '400px' });
            });
        };
        var addCustomInstrument = function () {
            var trayProposalId = $('.configure-tray-select').val();
            var proposedTrayName = $('.configure-tray-select option:selected').text().trim();
            var instrumentId = $('#custom-instrument-select').val();
            var quantity = $('#custom-instrument-quantity').val();

            if (quantity == 0) {
                alert('Provide quantity of instruments');
                return;
            }

            var instruments = [
                {
                    InstrumentID: instrumentId,
                    Quantity: quantity
                }
            ];

            trayRationalization.addProposedTrayItems(trayProposalId, proposedTrayName, instruments, function(proposedTrayId) {
                $('#custom-instrument-modal').modal('hide');
                refreshPage(proposedTrayId);
            });
        };

        var showConfigureModal = function(proposedTrayId) {
            var $modal = $('#configure-tray-modal');
            $modal.modal('show');
            
            var trayName = $('.configure-tray-select option:selected').text().trim();

            var context = {
                TrayProposalID: proposedTrayId,
                TrayName: trayName,
                Specialties: specialties,
                Trays: trays,
                Surgeons: surgeons,
                Questions: questions,
                Vendor: vendor
            };

            $('.proposal-detail').html('');

            var $proposalDetail = $('.proposal-header');
            $proposalDetail.html(compiledManageProposal(context));
            
            $proposalDetail.data('proposed-tray-id', proposedTrayId);
            
            $proposalDetail.find('.config-specialty').select2({ width: '400px' })
                .on('change', specialtyChanged);
            $proposalDetail.find('.config-tray').select2({ width: '400px' })
                .on('change', loadConfigurationItems);
            $proposalDetail.find('.config-surgeon').select2({ width: '400px' })
                .on('change', surgeonChanged);
            $proposalDetail.find('.config-card').select2({ width: '400px' })
                .on('change', loadConfigurationItems);
        };

        var toggleTrayFilter = function() {
            loadConfigHeader();
            setupConfiguration();
        };

        var loadConfigHeader = function() {
            var filter = $('.configure-tray-filter').val();
            if (filter == '')
                filter = null;
            else
                filter = parseInt(filter);

            var context = {
                Proposals: _.filter(proposals, { VendorID: filter })
            };
            $('#tray-configuration-header').html(compiledConfigHdr(context));
        };

        var setupConfiguration = function() {
            var $proposed = $('.configure-tray-select');
            var proposedTrayId = $proposed.val();

            if (proposedTrayId == null)
                return;

            $('.config-tray-name').text($proposed.find('option:selected').text());
            var overlapPcnt =  $('.config-overlap-pcnt').val();
            var configurationTab = $('#tray-configuration-list .nav-tabs li.active a').attr('href');

            $('#tray-configuration-list #items').text('Loading ...');

            trayRationalization.getManageProposedTray(proposedTrayId, overlapPcnt, function(data) {
                proposedTray = data.ProposedTray;

                var activeInstruments = _.filter(data.Instruments, instrument => instrument.HistoryType == null);
                data.Quantity = _.sumBy(activeInstruments, 'Quantity');
                data.SourceQty = _.sumBy(activeInstruments, 'SourceQty');

                data.Categories = _.filter(categories, category => category.SpecialtyID == data.ProposedTray.SpecialtyID);
                data.Eponyms = eponyms;
                data.Types = types;

                $('#proposed-tray-summary').html(compiledTraySummaryTemplate(data));
                
                $('.edit-tray-status').val(data.ProposedTray.Status);
                $('.edit-tray-name').val(data.ProposedTray.TrayName);
                $('.edit-tray-vendor').val(data.ProposedTray.VendorID);
                $('.edit-tray-specialty').val(data.ProposedTray.SpecialtyID);
                $('.edit-tray-phase').val(data.ProposedTray.TrayProposalPhaseID);
                
                $('#tray-configuration-list #items').html(compiledConfigItemList(data));
                $('#tray-configuration-list #cards').html(compiledConfigCardList(data));
                $('#tray-configuration-list #tray-audit-list').html(compiledAuditList(data));
                $('#tray-configuration-list #tray-count-list').html(compiledCountList(data));
                $('#tray-configuration-list #tray-approval').html(compiledApprovalTemplate(data));
                
                if (data.ReadOnly) {
                    $('#tray-configuration-list').find('input, select, textarea').attr('disabled', 'disabled');
                    $('.tray-edit-btn').hide();
                } else {
                    $('.tray-edit-btn').show();
                }

                $.each($('select.initializable'), function (index, select) {
                    var $select = $(select);
                    $select.val($select.data('original-value'));
                });

                if (overlapPcnt != null) {
                    $('.config-overlap-pcnt').val(overlapPcnt);
                }
                
                if (configurationTab != null) {
                    $('#tray-configuration-list a[href="' + configurationTab + '"]').tab('show');
                }
            });
        };

        var toggleConfigurationCard = function(e) {
            var isChecked = $(this).is(':checked');
            $('.configuration-card-chk').prop('checked', isChecked);
        };

        var deleteProposedTrayInstrument = function(e) {
            e.preventDefault();

            var trayProposalId = $('.configure-tray-select').val();
            var instrumentId = $(this).data('instrument-id');
            var proceed = confirm('Delete this instrument from proposed tray?');

            if (!proceed) {
                return;
            }

            trayRationalization.deleteProposedTrayItem(trayProposalId, instrumentId, function(data) {
                refreshPage(trayProposalId);
            });
        };

        var toggleHistoryVisibility = function() {
            var toggle = $(this).is(':checked');
            if (toggle) {
                $('.history-row').show();
            } else {
                $('.history-row').hide();
            }
        };

        var saveTrayConfigurationInstruments = function() {
            if (proposedTray == null || proposedTray.SpecialtyID == null) {
                alert('No specialty selected for tray.  Please assign a specialty.');
                return;
            }

            var trayProposalId = $('.configure-tray-select').val();
            var instruments = new Array();
            var proceed = true;

            $.each($('.tray-configuration-instruments .instrument-row'), function(idx, row) {
                var $row = $(row);
                var instrumentId = $row.data('instrument-id');
                var quantity = $row.find('.config-quantity').val();
                var reason = $row.find('.config-reason').val();
                var comments = $row.find('.config-comments').val();
                var categoryId = $row.find('.config-category').val();
                var eponymId = $row.find('.config-eponym').val();
                var typeId = $row.find('.config-type').val();
                var description = $row.find('.config-description').val();
                var size = $row.find('.config-size').val();
                var sequence = $row.find('.config-sequence').val();
                
                if (_.find(instruments, {'Sequence' : sequence}) != null) {
                    alert('Error - Sequence: ' + sequence + ' found multiple times.');
                    proceed = false;
                    return false;
                }

                instruments.push({
                    InstrumentID: instrumentId,
                    Quantity: quantity,
                    Reason: reason,
                    Comments: comments,
                    CategoryID: categoryId,
                    EponymID: eponymId,
                    TypeID: typeId,
                    Description: description,
                    Size: size,
                    Sequence: sequence
                });
            });

            if (!proceed)
                return;

            trayRationalization.updateProposedTrayItems(trayProposalId, instruments, function(data) {
                refreshPage(trayProposalId);
                alert('Saved');
            });
        };

        var exportTrayConfiguration = function() {
            var proposedTrayId = $('.configure-tray-select').val();
            
            if (proposedTrayId == null || proposedTrayId == '')
                return;

            var type = $(this).data('type');
            trayRationalization.getProposedTrayExport(proposedTrayId, type, function(data) {
                var proposedName = $('.configure-tray-select option:selected').text().trim();
                var filename = (type == 'surgical' ? proposedName + ' Proposed Tray Configuration - SURGICAL TECH.csv'
                    : proposedName + ' Proposed Tray Configuration - SPECIALIST.csv');
                var contentType = 'data: application/csv';
                download(data, filename, contentType);
            });
        };

        var saveTrayCardConfiguration = function() {
            var proposedTrayId = $('.configure-tray-select').val();
            
            if (proposedTrayId == null || proposedTrayId == '')
                return;

            var selectedTrays = new Array();
            $.each($('.configuration-card-row'), function() {
                var $cardRow = $(this);

                var exportItem = $cardRow.find('.configuration-card-chk').is(':checked');
                if (exportItem) {
                    selectedTrays.push({
                        CardID: $cardRow.data('card-id'),
                        TrayID: $cardRow.data('tray-id')
                    });
                }
            });

            if (selectedTrays.length == 0) {
                alert('No trays selected');
                return;
            }

            trayRationalization.putCardListExport(proposedTrayId, selectedTrays, function(data) {
                alert('Saved');
            });
        };

        var exportCardConfiguration = function() {
            var proposedTrayId = $('.configure-tray-select').val();
            
            if (proposedTrayId == null || proposedTrayId == '')
                return;

            var selectedTrays = new Array();
            $.each($('.configuration-card-row'), function() {
                var $cardRow = $(this);

                var exportItem = $cardRow.find('.configuration-card-chk').is(':checked');
                if (exportItem) {
                    selectedTrays.push({
                        CardID: $cardRow.data('card-id'),
                        TrayID: $cardRow.data('tray-id')
                    });
                }
            });

            if (selectedTrays.length == 0) {
                alert('No trays selected');
                return;
            }

            trayRationalization.getCardListExport(proposedTrayId, selectedTrays, function(data) {
                var proposedName = $('.configure-tray-select option:selected').text();
                var filename = proposedName + ' Proposed Card Assignments.csv';
                var contentType = 'data: application/csv';
                download(data, filename, contentType);
            });
        };

    var specialtyChanged = function(e) {
        var selectedSpecialties = $(e.target).val();

        var $surgeonSelect = $('#tray-configuration-header .config-surgeon');
        $surgeonSelect.empty();

        $.each(surgeons, function() {
            var specialtyId = (this.SpecialtyID == null ? null : this.SpecialtyID.toString());

            if (selectedSpecialties == null ||
                _.indexOf(selectedSpecialties, specialtyId) > -1) {

                $surgeonSelect.append($('<option></option')
                    .attr('value', this.UserID)
                    .text(this.LastName + ', ' + this.FirstName));
            }
        });

        loadConfigurationItems();
    };

        var surgeonChanged = function(e) {
            var surgeons = $(e.target).val();
            
            var $cardSelect = $('#configure-tray-modal .config-card');
            $cardSelect.empty();

            loadConfigurationItems();

            if (surgeons == null) {
                $cardSelect.append('<option value="">Select surgeon</option>');
            } else {
                trayRationalization.surgeonCards(surgeons, function(cards) {
                    $.each(cards, function() {
                        $cardSelect.append($('<option></option')
                            .attr('value', this.CardID)
                            .text(this.OwnerLastName + ' - ' + this.CardDescription));
                    }); 
                });
            }
        };

        var loadConfigurationItems = function() {
            var trayProposalId = $('.configure-tray-select').val();
            var $header = $('#configure-tray-modal');

            var questions = new Array();
            var selectedSpecialties = $header.find('.config-specialty').val();
            var selectedTrays = $header.find('.config-tray').val();
            var surgeons = $header.find('.config-surgeon').val();
            var selectedCards = $header.find('.config-card').val();
            var cptCode = $header.find('.config-cpt').val();
            $.each($header.find('.config-question'), function(idx, question) {
                var $question = $(question);
                var answer = $question.val();
                if (answer != '') {
                    questions.push({
                        QuestionID: $question.data('question'),
                        Answer: $question.val()
                    });
                }
            });

            if (selectedSpecialties == null && selectedTrays == null && surgeons == null && selectedCards == null && cptCode == '' && questions.length == 0) {
                $('#configure-tray-modal .proposal-detail').html('No filter provided');
                return;
            }

            $('#configure-tray-modal .proposal-detail').html('Loading...');

            trayRationalization.trayRationalizationConfig(trayProposalId, selectedSpecialties, selectedTrays, surgeons, selectedCards, cptCode, questions, function(data) {
                $('#configure-tray-modal .proposal-detail').html(compiledManageProposalItems(data));
            });
        };

        var changeDetailSpecialty = function() {
            var filterCards = cards;
            var specialtyId = $('.detail-specialty').val();
            var $cards = $('.detail-card');
            var cardId = $cards.val();

            if (specialtyId != '') {
                filterCards = _.filter(cards, { SpecialtyID: parseInt(specialtyId) });
            }

            $cards.empty();
            
            $cards.append($('<option>', {
                value: '',
                text: 'Any'
            }));

            $.each(filterCards, function(idx, filterCard) {
                $cards.append($('<option>', {
                    value: filterCard.CardID,
                    text: filterCard.CardDescription
                }));
            });

            $cards.val(cardId);
        };

        var updateQuantityDetail = function() {
            var trayProposalId = $('.configure-tray-select').val();

            var instruments = new Array();
            $.each($('.tray-detail-qty'), function(idx, dom) {
                var qty = $(dom).find('.proposed-qty').val();
                var instrumentId = $(dom).data('instrument-id');
                instruments.push({
                    InstrumentID: instrumentId,
                    Quantity: qty
                });
            });
            
            trayRationalization.updateProposedTrayQuantities(trayProposalId, instruments, function(data) {
                refreshPage(trayProposalId);
            });
        };

        var exportTrayDetail = function() {
            var trayProposalId = $('.configure-tray-select').val();
            var cardId = $('.detail-card').val();
            var trayIds = new Array();
            $.each($('.tray-detail-row'), function(idx, row) {
                var $row = $(row);
                var type = $row.find('.detail-tray-type').val();
                var trayId = $row.find('.detail-tray').val();
                if (trayId == '')
                    return;

                trayIds.push({
                    Type: type,
                    ID: trayId
                });
            });
            
            trayRationalization.getProposedTrayDetail(trayProposalId, cardId, trayIds, function(data) {
                var proposedName = $('.configure-tray-select option:selected').text();
                var filename = proposedName + ' Proposed Detail Item Assignment.csv';
                var contentType = 'data: application/csv';
                download(data, filename, contentType);
            });
        };

        var sortCards = function(e) {
            e.preventDefault();
            
            var trayProposalId = $('.configure-tray-select').val();
            var overlapPcnt =  $('.config-overlap-pcnt').val();

            var $target = $(this);
            cardSortField = $target.data('sort-by');
            cardSortDir = $target.data('sort-dir');

            trayRationalization.getCardOverlap(trayProposalId, overlapPcnt, cardSortField, cardSortDir, function(data) {
                $('#tray-configuration-list #cards').html(compiledConfigCardList(data));
            });
        };

        var compareSortField = null;
        var compareSortDir = null;

        var sortComparison = function(e) {
            e.preventDefault();

            var $target = $(this);
            compareSortField = $target.data('sort-by');
            compareSortDir = $target.data('sort-dir');

            loadComparison();
        };

        var loadComparison = function() {
            var trayId = $('.compare-tray').val();
            var overlap = $('.compare-overlap').val();
            var buffer = $('.compare-buffer').val();

            trayRationalization.trayRationalizationCompare(trayId, overlap, buffer, function(data) {
                if (compareSortField != null) {
                    data = _.orderBy(data, [compareSortField], [compareSortDir]);
                }
            
                $('#tray-comparison-list').html(compiledCompareList(data));
            });
        };

        var loadDetail = function() {
            var proposedTrayId = $('.configure-tray-select').val();
            var cardId = $('.detail-card').val();
            var trayIds = new Array();
            $.each($('.tray-detail-row'), function(idx, row) {
                var $row = $(row);
                var type = $row.find('.detail-tray-type').val();
                var trayId = $row.find('.detail-tray').val();
                if (trayId == '')
                    return;

                trayIds.push({
                    Type: type,
                    ID: trayId
                });
            });

            if (cardId == '' && trayIds.length == 0) {
                $('#tray-detail-list').text('Please select a card or tray for analysis');
                return;
            }

            $('#please-wait-modal').modal('show');
            trayRationalization.trayRationalizationDetail(proposedTrayId, cardId, trayIds, function(data) {
                $('#please-wait-modal').modal('hide');
                $('#tray-detail-list').html(compiledDetailList(data));
            });
        };

        var filterDetailTray = function() {
            var $row = $(this).closest('div.row');
            applyTrayDetailFilter($row);
        };

        var applyTrayDetailFilter = function($row) {
            var type = $row.find('.detail-tray-type').val();
            var options;
            if (type == 'P') {
                options = proposals.map(function(proposal) {
                    return { ID: proposal.TrayProposalID, Name: proposal.TrayName };
                });
            } else if (type == 'E') {
                options = collections.map(function(collection) {
                    return { ID: collection.ItemID, Name: collection.ItemDescription };
                });
            } else {
                options = trays.map(function(tray) {
                    return { ID: tray.ItemID, Name: tray.ItemDescription };
                });
            }

            var $tray = $row.find('.detail-tray');
            $tray.empty();
            var option = '<option value="">Choose</option>';
            $.each(options, function(idx, value) {
                option += '<option value="' + value.ID + '">' + value.Name + '</option>';
            });
            $tray.append(option);
        };

        var addDetailTray = function(e) {
            e.preventDefault();
            var $row = $(this).closest('div.row');
            $row.after(compiledDetailAdditional({ Trays: trays }));

            
            $row.parent().find('.select2').select2({ width: '400px'})
                .on('change', loadDetail);;
        };

        var removeDetailTray = function(e) {
            e.preventDefault();
            var $row = $(this).closest('div.row');
            $row.remove();
        };

        var editVennData = function() {
            var $button = $(this);
            var instrumentId = $button.data('instrument-id');
            var trayId = $button.data('tray-id');
            var quantity = $button.data('quantity');
            var instrument = $button.data('instrument');

            var $modal = $('#edit-tray-instrument-modal');
            $modal.modal('show');
            $modal.find('.edit-instrument-name').val(instrument);
            $modal.find('.edit-instrument-quantity').val(quantity);
            
            var tray = $button.hasClass('venn-tray');
            $modal.find('.edit-proposed-item-btn').text(tray ? 'Add to Proposed Tray' : 'Save');

            $modal.find('.edit-proposed-item-btn').data('instrument-id', instrumentId);
            $modal.find('.edit-proposed-item-btn').data('tray-id', trayId);
        };

        var editProposedItem = function() {
            var proposedTrayId = $('.configure-tray-select').val();
            var proposedTrayName = $('.configure-tray-select option:selected').text().trim();
            var $modal = $('#edit-tray-instrument-modal');
            var $button = $(this);
            
            var instrumentId = $button.data('instrument-id');
            var trayId = $button.data('tray-id');
            var quantity = $modal.find('.edit-instrument-quantity').val();

            if (quantity == '') {
                alert('Please provide desired quantity');
                return;
            }

             var instruments = [{
                            InstrumentID: instrumentId,
                            TrayItemID: trayId,
                            Quantity: quantity
                        }];

            
            trayRationalization.addProposedTrayItems(proposedTrayId, proposedTrayName, instruments, function(proposedTrayId) {
                $modal.modal('hide');
                refreshPage(proposedTrayId);
            });
        };

        var loadVenn = function() {
            var proposedTrayId = $('.configure-tray-select').val();
            var tray1 = $('.venn-tray-1').val();
            var tray2 = $('.venn-tray-2').val();
            var standardizedTrayID = $('.venn-tray-standard').val();

            $('#venn-canvas').find('.venn-data,.venn-header').remove();
            
            if (tray1 == '' && tray2 == '' && standardizedTrayID == '') {
                $('#venn-summary').html('Please select a card or tray for analysis');
                return;
            }

            trays = [tray1, tray2];

            trayRationalization.trayRationalizationOverlap(proposedTrayId, trays, standardizedTrayID, function(data) {
                $('#venn-summary').html(compiledVennList(data));
            
                vennProposedString(200, data.Proposed, 'venn-data venn-proposed');
                vennProposedString(1250, data.Trays, 'venn-data venn-tray');
                vennProposedString(800, data.Shared, 'venn-data venn-shared');
            });
        };

        var vennProposedString = function(x, trays, className) {
            var canvas = d3.select('svg');
            var y = 220;
            
            $.each(trays, function(i, tray) {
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

                    $.each(tray.Instruments, function(idx, item) {
                        var text = canvas.append('text')
                            .attr('x', x)
                            .attr('y', y)
                            .attr('fill', item.Warning ? 'red' : 'blue')
                            .attr('class', className)
                            .attr('data-instrument-id', item.InstrumentID)
                            .attr('data-tray-id', item.TrayItemID)
                            .attr('data-quantity', item.Quantity)
                            .attr('data-instrument', item.InstrumentName)
                            .text(item.InstrumentName + ' - ' + item.Quantity + ' - ' + item.AvgUsed + ' - $' + item.InstrumentCost);

                        y += 20;
                    });

                    y += 20;
                });
        };

        var auditSurgeonChanged = function(e) {
            var surgeonId = $(e.target).val();
            
            var $cardSelect = $('#tray-audit-modal .audit-case-card');
            $cardSelect.empty();

            if (surgeonId == '') {
                $cardSelect.append('<option value="">Select surgeon</option>');
            } else {
                $cardSelect.append('<option value=""></option>');
                trayRationalization.surgeonCards([surgeonId], function(cards) {
                    $.each(cards, function() {
                        $cardSelect.append($('<option></option')
                            .attr('value', this.CardID)
                            .text(this.OwnerLastName + ' - ' + this.CardDescription));
                    }); 
                });
            }
        };

        var showSearchAuditCase = function() {
            $('#tray-audit-modal').find('.modal-title').text('Add Case for Audit');
            $('.audit-case-search-btn').data('target', 'A');
            $('.add-selected-cases-btn').data('target', 'A');
            $('#tray-audit-modal').modal('show');
        };

        var showSearchCountCase = function() {
            $('#tray-audit-modal').find('.modal-title').text('Add Case for Counting');
            $('.audit-case-search-btn').data('target', 'A');
            $('.add-selected-cases-btn').data('target', 'C');
            $('#tray-audit-modal').modal('show');
        };

        var downloadSummary = function() {
            var trayProposalId = $('.configure-tray-select').val();
            $('#please-wait-modal').modal('show');
            
            trayRationalization.getTraySummary(trayProposalId, function(data) {
                $('#please-wait-modal').modal('hide');

                var proposedName = $('.configure-tray-select option:selected').text().trim();
                var filename = proposedName + ' Tray Summary.pdf';
                var contentType = 'data: application/pdf';
                download(data, filename, contentType);
            });
        };

        var showDownloadAnalytics = function() {
            $('#analytics-modal').modal('show');
        };

        var downloadAnalytics = function() {
            var trayProposalId = $('.configure-tray-select').val();
            $('#analytics-modal').modal('hide');
            $('#please-wait-modal').modal('show');

            var specialtyId = $('#analytic-specialty').val();
            var trayId = $('#analytic-tray').val();

            trayRationalization.getTraySummaryAnalytics(trayProposalId, specialtyId, trayId, function(data) {
                $('#please-wait-modal').modal('hide');

                var proposedName = $('.configure-tray-select option:selected').text().trim();
                var filename = proposedName + ' Tray Summary.pdf';
                var contentType = 'data: application/pdf';
                download(data, filename, contentType);
            });
        };

        var uploadApproval = function() {
            $('#upload-approval-modal').modal('show');
            var type = $(this).data('type');

            $('#file-upload-form').data('type', type);
        };

        var uploadApprovalExecute = function(type) {
            var fileSource = $('#import-file-source')[0];

            if (fileSource.files.length == 0) {
                alert('Please select a file to import');
                return;
            }
            
            var trayProposalId = $('.configure-tray-select').val();
            var file = fileSource.files[0];

            var formData = new FormData();
            formData.append('filename', file, file.name);
            
            $('#upload-approval-modal').modal('hide');
            $('#please-wait-modal').modal('show');

            trayRationalization.putApproval(trayProposalId,
                type,
                formData,
                function(data) {
                    $('#please-wait-modal').modal('hide');
                    $('#import-file-source').val('');
                    refreshPage(trayProposalId);
                });
        };

        var downloadApproval = function(e) {
            e.preventDefault();
            var trayProposalId = $('.configure-tray-select').val();
            var type = $(this).data('type');
            var filename = $(this).data('file');
            
            trayRationalization.getTrayApproval(trayProposalId, type, function(data) {
                var contentType = 'data: application/octet-stream';
                download(data, filename, contentType);
            });
        };

        var searchAuditCase = function() {
            var trayProposalId = $('.configure-tray-select').val();

            var surgeonUserId = $('.audit-case-surgeon').val();
            var specialtyId = $('.audit-case-specialty').val();
            var trayId = $('.audit-case-tray').val();
            var cardId = $('.audit-case-card').val();
            var beginDate = $('.audit-case-begin-date').val();
            var endDate = $('.audit-case-end-date').val();
            var target = $(this).data('target');
            
            $('#tray-audit-search-pnl').html('Searching...');

            trayRationalization.searchCases(trayProposalId,
                surgeonUserId,
                specialtyId,
                trayId,
                cardId,
                beginDate,
                endDate,
                target,
                function(data) {
                    $('#tray-audit-search-pnl').html(compiledAuditCaseList(data));
                });
        };

        var addAuditCases = function() {
            var surgeries = new Array();
            var target = $(this).data('target');

            $.each($('#tray-audit-search-pnl input'), function(idx, row) {
                var checked = $(this).is(':checked');
                if (checked) {
                    surgeries.push($(this).data('surgery-id'));
                }
            });
            
            if (surgeries.length == 0) {
                alert('No cases selected');
                return;
            }

            $('#tray-audit-modal').modal('hide');

            var proposedTrayId = $('.configure-tray-select').val();
            
            trayRationalization.addCaseAudit(proposedTrayId, surgeries, target, function(data) {
                refreshPage(proposedTrayId);
            });
        };

        var markCaseAudited = function() {
            var $button = $(this);
            var proposedTrayId = $('.configure-tray-select').val();
            var $row = $button.closest('tr');
            var surgeryId = $button.data('surgery-id');
            var target = $button.data('target');
            var scrubTechUserId = $row.find('.scrub-tech-user').val();

            if (scrubTechUserId == '') {
                alert('Please select auditing scrub technician');
                return;
            }

            trayRationalization.updateCaseAudit(proposedTrayId, surgeryId, scrubTechUserId, target, function(data) {
                refreshPage(proposedTrayId);
            });
        };

        var deleteCaseAudit = function(e) {
            e.preventDefault();
            var proceed = confirm('Delete this case?');

            if (!proceed)
                return;
            
            var proposedTrayId = $('.configure-tray-select').val();
            var surgeryId = $(this).data('surgery-id');
            var target = $(this).data('target');
            
            trayRationalization.deleteCaseAudit(proposedTrayId,
                surgeryId,
                target,
                function(data) {
                    refreshPage(proposedTrayId);
                });
        };

        var trayAuditExport = function() {
            var proposedTrayId = $('.configure-tray-select').val();

            trayRationalization.getTrayAuditExport(proposedTrayId, 'A', null, null, function(data) {
                var proposedName = $('.configure-tray-select option:selected').text();
                var filename = proposedName + ' Audit Assignment.csv';
                var contentType = 'data: application/csv';
                download(data, filename, contentType);
            });
        };

        var trayCountExport = function() {
            var proposedTrayId = $('.configure-tray-select').val();

            trayRationalization.getTrayAuditExport(proposedTrayId, 'C', null, null, function(data) {
                var proposedName = $('.configure-tray-select option:selected').text();
                var filename = proposedName + ' Count Assignment.csv';
                var contentType = 'data: application/csv';
                download(data, filename, contentType);
            });
        };

        var summaryAuditExport = function() {
            var auditType = $('#audit-summary-filter-type').val();
            var startDate = $('#audit-summary-start-date').val();
            var endDate = $('#audit-summary-end-date').val();

            trayRationalization.getTrayAuditExport(null, auditType, startDate, endDate, function(data) {
                var proposedName = $('.configure-tray-select option:selected').text();
                var filename = proposedName + ' Audit Summary.csv';
                var contentType = 'data: application/csv';
                download(data, filename, contentType);
            });
        };

        var updateCountDetails = function() {
            var $container = $(this).closest('.tab-content');
            updateTrayAuditDetails($container, 'C');
        };

        var updateAuditDetails = function() {
            var $container = $(this).closest('.tab-content');
            updateTrayAuditDetails($container, 'A');
        };

        var updateTrayAuditDetails = function ($container, target) {
            var proposedTrayId = $('.configure-tray-select').val();

            var audits = new Array();
            $.each($container.find('.audit-summary-row'),
                function(idx, row) {
                    var $row = $(row);
                    audits.push({
                        SurgeryID: $row.data('surgery-id'),
                        SurgeryCpts: [
                            $row.find('.cpt-code-1').val(),
                            $row.find('.cpt-code-2').val(),
                            $row.find('.cpt-code-3').val()
                        ],
                        Comments: $row.find('.comments').val()
                });
            });

            trayRationalization.updateTrayAuditDetails(proposedTrayId, audits, target, function(data) {
                refreshPage(proposedTrayId);
            });
        };

        var loadAuditSummary = function() {
            var trayId = $('#audit-summary-filter-tray').val();
            var auditType = $('#audit-summary-filter-type').val();
            var specialtyId = $('#audit-summary-filter-specialty').val();
            var startDate = $('#audit-summary-start-date').val();
            var endDate = $('#audit-summary-end-date').val();

            trayRationalization.getAuditSummary(auditType, trayId, specialtyId, startDate, endDate, function(data) {
                $('#tray-audit-summary-list').html(compiledAuditSummaryList(data));
            });
        };
    
        // Initialize the page.
        init();

    // Public API
    return {};
});